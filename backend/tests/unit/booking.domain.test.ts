import {
  assertCanReserve,
  hasStarted,
  placeBooking,
  type ReservableEvent,
} from "../../src/modules/bookings/booking.domain.js";
import { TicketCount } from "../../src/modules/bookings/ticketCount.js";
import { DAY, HOUR } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-01T12:00:00.000Z");
const MS = 1;
const after = (ms: number) => new Date(NOW.getTime() + ms);

function event(overrides: Partial<ReservableEvent> = {}): ReservableEvent {
  return { id: "evt-1", dateTime: after(DAY), seatsAvailable: 10, ticketPriceCents: 4999, ...overrides };
}

const tickets = (n: number) => TicketCount.of(n);

/** Captures what assertCanReserve throws, so the error's code and message can be checked. */
function reserveError(target: ReservableEvent, count: number): unknown {
  try {
    assertCanReserve(target, tickets(count), NOW);
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("hasStarted", () => {
  it("is false before the start time", () => {
    expect(hasStarted(after(MS), NOW)).toBe(false);
  });

  it("is true exactly at the start time", () => {
    expect(hasStarted(NOW, NOW)).toBe(true);
  });

  it("is true after the start time", () => {
    expect(hasStarted(after(-MS), NOW)).toBe(true);
  });
});

describe("assertCanReserve", () => {
  it("allows booking fewer tickets than the seats available", () => {
    expect(reserveError(event({ seatsAvailable: 10 }), 3)).toBeUndefined();
  });

  it("allows booking exactly the remaining seats", () => {
    expect(reserveError(event({ seatsAvailable: 4 }), 4)).toBeUndefined();
  });

  it("allows booking an event that starts a millisecond from now", () => {
    expect(reserveError(event({ dateTime: after(MS) }), 1)).toBeUndefined();
  });

  it("rejects more tickets than the seats available, saying how many are left", () => {
    expect(reserveError(event({ seatsAvailable: 2 }), 3)).toMatchObject({
      code: "INSUFFICIENT_SEATS",
      httpStatus: 400,
      message: "Only 2 seats are available",
    });
  });

  it("uses the singular for a single remaining seat", () => {
    expect(reserveError(event({ seatsAvailable: 1 }), 2)).toMatchObject({ message: "Only 1 seat is available" });
  });

  it("rejects any booking for a sold-out event", () => {
    expect(reserveError(event({ seatsAvailable: 0 }), 1)).toMatchObject({
      code: "EVENT_SOLD_OUT",
      httpStatus: 400,
      message: "This event is sold out",
    });
  });

  it.each([
    ["has already happened", -HOUR],
    ["starts exactly now", 0],
  ])("rejects an event that %s", (_case, offset) => {
    expect(reserveError(event({ dateTime: after(offset) }), 1)).toMatchObject({
      code: "EVENT_ALREADY_STARTED",
      httpStatus: 400,
      message: "This event has already started and can no longer be booked",
    });
  });

  it("reports a past event as started even when it is also sold out", () => {
    expect(reserveError(event({ dateTime: after(-HOUR), seatsAvailable: 0 }), 1)).toMatchObject({
      code: "EVENT_ALREADY_STARTED",
    });
  });
});

describe("placeBooking", () => {
  it("records who booked what, when, and as confirmed", () => {
    const booking = placeBooking({ event: event({ id: "evt-42" }), userId: "user-7", tickets: tickets(3), now: NOW });

    expect(booking).toEqual({
      userId: "user-7",
      eventId: "evt-42",
      tickets: 3,
      totalPriceCents: 14997,
      bookedAt: NOW,
      status: "confirmed",
    });
  });

  it("snapshots the total as the ticket price at booking time multiplied by the tickets", () => {
    expect(placeBooking({ event: event({ ticketPriceCents: 2500 }), userId: "u", tickets: tickets(4), now: NOW }))
      .toMatchObject({ totalPriceCents: 10000 });
  });

  it("keeps totals exact by working in whole cents", () => {
    // 0.10 x 3 is 0.30000000000000004 in floating point, but 10 x 3 cents is exactly 30.
    expect(placeBooking({ event: event({ ticketPriceCents: 10 }), userId: "u", tickets: tickets(3), now: NOW }))
      .toMatchObject({ totalPriceCents: 30 });
  });

  it("gives a free event a total of zero", () => {
    expect(placeBooking({ event: event({ ticketPriceCents: 0 }), userId: "u", tickets: tickets(5), now: NOW }))
      .toMatchObject({ totalPriceCents: 0 });
  });
});
