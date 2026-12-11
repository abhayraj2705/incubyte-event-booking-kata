import { BusinessRuleError } from "../../shared/errors/AppError.js";

/**
 * The number of tickets in a booking: always a whole number of at least 1.
 *
 * Making it a value object means an invalid count cannot exist past this
 * point, so the rest of the booking logic never has to re-check it. A numeric
 * string such as "2" is rejected on purpose: the API contract is a JSON number.
 */
export class TicketCount {
  private constructor(readonly value: number) {}

  static of(raw: unknown): TicketCount {
    if (typeof raw !== "number" || !Number.isInteger(raw) || raw < 1) {
      throw new BusinessRuleError("INVALID_TICKET_COUNT", "Tickets must be a whole number of at least 1");
    }
    return new TicketCount(raw);
  }
}
