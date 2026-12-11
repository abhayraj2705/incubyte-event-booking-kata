import type { Clock } from "../../shared/clock.js";
import { BusinessRuleError, NotFoundError } from "../../shared/errors/AppError.js";
import type { TransactionRunner } from "../../shared/transaction.js";
import type { EventRepository } from "../events/event.repository.js";
import { assertCancellable, assertCanReserve, placeBooking } from "./booking.domain.js";
import type { Booking, BookingRepository, BookingWithEvent } from "./booking.repository.js";
import { TicketCount } from "./ticketCount.js";

/** Booking use cases: orchestrates the pure booking rules and persistence. */
export class BookingsService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly transactions: TransactionRunner,
    private readonly clock: Clock,
  ) {}

  /**
   * Books tickets for an event.
   *
   * The domain rules give the caller a precise reason for any rejection, but the
   * guarantee against overselling comes from reserveSeats(): a single atomic
   * "decrement only if enough seats remain" update. Running it in a transaction
   * with the booking insert means seats are never taken without a booking.
   */
  async book(userId: string, eventId: string, rawTickets: unknown): Promise<Booking> {
    const tickets = TicketCount.of(rawTickets);
    const now = this.clock.now();

    return this.transactions.run(async (session) => {
      const event = await this.events.findById(eventId, session);
      if (!event) throw new NotFoundError("EVENT_NOT_FOUND", `No event found with id ${eventId}`);
      assertCanReserve(event, tickets, now);

      const reserved = await this.events.reserveSeats(eventId, tickets.value, now, session);
      if (!reserved) {
        // A concurrent booking took the seats between our read and our update.
        throw new BusinessRuleError("INSUFFICIENT_SEATS", "Not enough seats are available");
      }

      return this.bookings.create(placeBooking({ event: reserved, userId, tickets, now }), session);
    });
  }

  /**
   * Cancels a booking and returns its tickets to the event.
   *
   * The domain rules give the precise reason for a rejection; the guarantee that
   * a booking is cancelled (and its seats returned) only once comes from the
   * conditional confirmed -> cancelled update. The status change and the seat
   * return run in one transaction, so neither can happen without the other.
   */
  async cancel(userId: string, bookingId: string): Promise<Booking> {
    const now = this.clock.now();

    return this.transactions.run(async (session) => {
      const booking = await this.bookings.findById(bookingId, session);
      if (!booking) throw new NotFoundError("BOOKING_NOT_FOUND", `No booking found with id ${bookingId}`);
      const event = await this.events.findById(booking.eventId, session);
      if (!event) throw new NotFoundError("EVENT_NOT_FOUND", `No event found with id ${booking.eventId}`);
      assertCancellable(booking, userId, event.dateTime, now);

      const cancelled = await this.bookings.markCancelled(bookingId, now, session);
      if (!cancelled) {
        // A concurrent request cancelled it between our read and our update.
        throw new BusinessRuleError("BOOKING_ALREADY_CANCELLED", "This booking has already been cancelled");
      }
      await this.events.releaseSeats(booking.eventId, booking.tickets, session);
      return cancelled;
    });
  }

  /** The user's own bookings with their events, newest first. */
  listForUser(userId: string): Promise<BookingWithEvent[]> {
    return this.bookings.findByUserWithEvents(userId);
  }
}
