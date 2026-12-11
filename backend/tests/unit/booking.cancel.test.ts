import { assertCancellable, type CancellableBooking } from "../../src/modules/bookings/booking.domain.js";
import { DAY } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-01T12:00:00.000Z");
const after = (ms: number) => new Date(NOW.getTime() + ms);
const OWNER = "user-owner";

const confirmed: CancellableBooking = { userId: OWNER, status: "confirmed" };
const cancelled: CancellableBooking = { userId: OWNER, status: "cancelled" };

function cancelError(booking: CancellableBooking, requesterId: string, eventStart: Date): unknown {
  try {
    assertCancellable(booking, requesterId, eventStart, NOW);
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("assertCancellable", () => {
  it("lets the owner cancel a confirmed booking before the event starts", () => {
    expect(cancelError(confirmed, OWNER, after(DAY))).toBeUndefined();
  });

  it("lets the owner cancel up to a millisecond before the start", () => {
    expect(cancelError(confirmed, OWNER, after(1))).toBeUndefined();
  });

  it("forbids anyone but the owner with 403 NOT_BOOKING_OWNER", () => {
    expect(cancelError(confirmed, "someone-else", after(DAY))).toMatchObject({
      code: "NOT_BOOKING_OWNER",
      httpStatus: 403,
      message: "You can only cancel your own bookings",
    });
  });

  it("rejects cancelling a booking twice with 400 BOOKING_ALREADY_CANCELLED", () => {
    expect(cancelError(cancelled, OWNER, after(DAY))).toMatchObject({
      code: "BOOKING_ALREADY_CANCELLED",
      httpStatus: 400,
      message: "This booking has already been cancelled",
    });
  });

  it.each([
    ["has already happened", -DAY],
    ["starts exactly now", 0],
  ])("rejects cancelling once the event %s", (_case, offset) => {
    expect(cancelError(confirmed, OWNER, after(offset))).toMatchObject({
      code: "EVENT_ALREADY_STARTED",
      httpStatus: 400,
      message: "This event has already started, so the booking can no longer be cancelled",
    });
  });

  it("checks ownership first, so other users learn nothing about the booking", () => {
    expect(cancelError(cancelled, "someone-else", after(-DAY))).toMatchObject({ code: "NOT_BOOKING_OWNER" });
  });

  it("reports an already-cancelled booking before a started event", () => {
    expect(cancelError(cancelled, OWNER, after(-DAY))).toMatchObject({ code: "BOOKING_ALREADY_CANCELLED" });
  });
});
