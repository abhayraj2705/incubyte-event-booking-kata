import type { Clock } from "../../shared/clock.js";
import { ConflictError } from "../../shared/errors/AppError.js";
import { toCents } from "../../shared/money.js";
import { DuplicateEventCodeError, type Event, type EventRepository } from "./event.repository.js";
import type { CreateEventInput } from "./events.schemas.js";

/** Event management use cases. */
export class EventsService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  /**
   * Creates an event. Uniqueness of the event code is enforced by the database
   * index rather than a prior lookup, so two simultaneous creates cannot both win.
   */
  async create(input: CreateEventInput): Promise<Event> {
    const { ticketPrice, ...rest } = input;
    try {
      return await this.events.create({ ...rest, ticketPriceCents: toCents(ticketPrice) });
    } catch (error) {
      if (error instanceof DuplicateEventCodeError) throw duplicateCode(input.eventCode);
      throw error;
    }
  }

  /** Events that have not started yet, soonest first. Time comes from the injected clock. */
  listUpcoming(): Promise<Event[]> {
    return this.events.findUpcoming(this.clock.now());
  }
}

function duplicateCode(eventCode: string): ConflictError {
  return new ConflictError("DUPLICATE_EVENT_CODE", `An event with code ${eventCode} already exists`);
}
