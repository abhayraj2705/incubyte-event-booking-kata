import type { Clock } from "../../shared/clock.js";
import { BusinessRuleError, NotFoundError } from "../../shared/errors/AppError.js";
import type { TransactionRunner } from "../../shared/transaction.js";
import type { EventRepository } from "../events/event.repository.js";
import { assertCanReserve, placeBooking } from "./booking.domain.js";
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

  /** The user's own bookings with their events, newest first. */
  listForUser(userId: string): Promise<BookingWithEvent[]> {
    return this.bookings.findByUserWithEvents(userId);
  }
}
