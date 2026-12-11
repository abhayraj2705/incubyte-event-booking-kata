import type { TicketCount } from "./ticketCount.js";

/** The parts of an event the booking rules need. */
export interface ReservableEvent {
  id: string;
  dateTime: Date;
  seatsAvailable: number;
  ticketPriceCents: number;
}

// Stubs: not implemented yet (see tests/unit/booking.domain.test.ts).
export function hasStarted(_eventStart: Date, _now: Date): boolean {
  return false;
}

export function assertCanReserve(_event: ReservableEvent, _tickets: TicketCount, _now: Date): void {}
