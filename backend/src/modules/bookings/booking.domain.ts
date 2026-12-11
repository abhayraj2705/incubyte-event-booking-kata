/**
 * Booking rules as pure functions: no database, no HTTP, and "now" is always
 * passed in. That keeps every rule fast to unit test and deterministic.
 */
import { BusinessRuleError } from "../../shared/errors/AppError.js";
import type { TicketCount } from "./ticketCount.js";

/** The parts of an event the booking rules need. */
export interface ReservableEvent {
  id: string;
  dateTime: Date;
  seatsAvailable: number;
  ticketPriceCents: number;
}

/**
 * An event has started once its start time is reached. "Exactly now" counts as
 * started, so the boundary is never ambiguous for booking or cancelling.
 */
export function hasStarted(eventStart: Date, now: Date): boolean {
  return eventStart.getTime() <= now.getTime();
}

/**
 * Throws if `tickets` cannot be booked for `event` at `now`. A started event is
 * reported first, because that is the reason that can never change.
 */
export function assertCanReserve(event: ReservableEvent, tickets: TicketCount, now: Date): void {
  if (hasStarted(event.dateTime, now)) {
    throw new BusinessRuleError(
      "EVENT_ALREADY_STARTED",
      "This event has already started and can no longer be booked",
    );
  }
  if (event.seatsAvailable === 0) {
    throw new BusinessRuleError("EVENT_SOLD_OUT", "This event is sold out");
  }
  if (tickets.value > event.seatsAvailable) {
    throw new BusinessRuleError("INSUFFICIENT_SEATS", `Only ${seats(event.seatsAvailable)} available`);
  }
}

function seats(count: number): string {
  return count === 1 ? "1 seat is" : `${count} seats are`;
}

export const BOOKING_STATUSES = ["confirmed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** A booking about to be stored. */
export interface NewBooking {
  userId: string;
  eventId: string;
  tickets: number;
  totalPriceCents: number;
  bookedAt: Date;
  status: BookingStatus;
}

/**
 * Builds the record of a successful booking. The total is fixed now, from the
 * ticket price at booking time, so later price changes never alter what a
 * customer was charged.
 */
export function placeBooking(input: {
  event: ReservableEvent;
  userId: string;
  tickets: TicketCount;
  now: Date;
}): NewBooking {
  const { event, userId, tickets, now } = input;
  return {
    userId,
    eventId: event.id,
    tickets: tickets.value,
    totalPriceCents: event.ticketPriceCents * tickets.value,
    bookedAt: now,
    status: "confirmed",
  };
}

/** The parts of a booking the cancellation rules need. */
export interface CancellableBooking {
  userId: string;
  status: BookingStatus;
}

// Stub: not implemented yet (see tests/unit/booking.cancel.test.ts).
export function assertCancellable(
  _booking: CancellableBooking,
  _requesterId: string,
  _eventStart: Date,
  _now: Date,
): void {}
