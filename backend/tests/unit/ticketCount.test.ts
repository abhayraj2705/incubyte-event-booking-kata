import { TicketCount } from "../../src/modules/bookings/ticketCount.js";

/** Captures whatever TicketCount.of throws, so the error's code can be checked. */
function errorFrom(raw: unknown): unknown {
  try {
    TicketCount.of(raw);
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("TicketCount", () => {
  it.each([1, 2, 10, 500])("accepts %d tickets", (raw) => {
    expect(TicketCount.of(raw).value).toBe(raw);
  });

  const invalid: Array<[string, unknown]> = [
    ["zero", 0],
    ["a negative number", -1],
    ["a fraction", 2.5],
    ["NaN", Number.NaN],
    ["Infinity", Number.POSITIVE_INFINITY],
    ["a numeric string", "2"],
    ["null", null],
    ["a missing value", undefined],
    ["a boolean", true],
  ];

  it.each(invalid)("rejects %s with a clear 400 INVALID_TICKET_COUNT error", (_case, raw) => {
    expect(errorFrom(raw)).toMatchObject({
      code: "INVALID_TICKET_COUNT",
      httpStatus: 400,
      message: "Tickets must be a whole number of at least 1",
    });
  });
});
