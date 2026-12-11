import type { Clock } from "../../shared/clock.js";
import { NotFoundError } from "../../shared/errors/AppError.js";
import type { EventRepository } from "../events/event.repository.js";
import { assertCanReserve, placeBooking } from "./booking.domain.js";
import type { Booking, BookingRepository } from "./booking.repository.js";
import { TicketCount } from "./ticketCount.js";

/** Booking use cases: orchestrates the pure booking rules and persistence. */
export class BookingsService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly clock: Clock,
  ) {}

  async book(userId: string, eventId: string, rawTickets: unknown): Promise<Booking> {
    const tickets = TicketCount.of(rawTickets);
    const now = this.clock.now();

    const event = await this.events.findById(eventId);
    if (!event) throw new NotFoundError("EVENT_NOT_FOUND", `No event found with id ${eventId}`);
    assertCanReserve(event, tickets, now);

    await this.events.setSeats(eventId, event.seatsAvailable - tickets.value);
    return this.bookings.create(placeBooking({ event, userId, tickets, now }));
  }
}
