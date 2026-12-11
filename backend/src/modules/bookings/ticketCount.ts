// Stub: no validation yet (see tests/unit/ticketCount.test.ts).
export class TicketCount {
  private constructor(readonly value: number) {}

  static of(raw: unknown): TicketCount {
    return new TicketCount(raw as number);
  }
}
