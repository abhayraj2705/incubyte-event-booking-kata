import type { Clock } from "../../shared/clock.js";
import { ConflictError, NotFoundError } from "../../shared/errors/AppError.js";
import { toCents } from "../../shared/money.js";
import {
  DuplicateEventCodeError,
  type Event,
  type EventChanges,
  type EventRepository,
} from "./event.repository.js";
import type { AddSeatsInput, CreateEventInput, SearchEventsInput, UpdateEventInput } from "./events.schemas.js";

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
      return await this.events.create({ ...rest, ...priceInCents(ticketPrice) });
    } catch (error) {
      if (error instanceof DuplicateEventCodeError) throw duplicateCode(input.eventCode);
      throw error;
    }
  }

  /**
   * Updates an event's details. Changing the code to another event's code is a
   * conflict; keeping its own code is fine, because the unique index only
   * clashes with *other* documents.
   */
  async update(id: string, input: UpdateEventInput): Promise<Event> {
    const { ticketPrice, ...rest } = input;
    const changes: EventChanges = { ...rest, ...priceInCents(ticketPrice) };
    try {
      const updated = await this.events.update(id, changes);
      if (!updated) throw eventNotFound(id);
      return updated;
    } catch (error) {
      if (error instanceof DuplicateEventCodeError) throw duplicateCode(input.eventCode ?? "");
      throw error;
    }
  }

  /** Makes more seats available for an event, e.g. when a bigger venue is booked. */
  async addSeats(id: string, input: AddSeatsInput): Promise<Event> {
    const updated = await this.events.addSeats(id, input.seats);
    if (!updated) throw eventNotFound(id);
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!(await this.events.delete(id))) throw eventNotFound(id);
  }

  /** Upcoming events matching the given filters, soonest first. */
  search(input: SearchEventsInput): Promise<Event[]> {
    const { minPrice, maxPrice, ...rest } = input;
    return this.events.search(
      {
        ...rest,
        ...(minPrice !== undefined && { minPriceCents: toCents(minPrice) }),
        ...(maxPrice !== undefined && { maxPriceCents: toCents(maxPrice) }),
      },
      this.clock.now(),
    );
  }

  /** Events that have not started yet, soonest first. Time comes from the injected clock. */
  listUpcoming(): Promise<Event[]> {
    return this.search({});
  }
}

/** The API speaks in currency units; storage uses whole cents. */
function priceInCents(ticketPrice: number): { ticketPriceCents: number };
function priceInCents(ticketPrice: number | undefined): { ticketPriceCents?: number };
function priceInCents(ticketPrice: number | undefined) {
  return ticketPrice === undefined ? {} : { ticketPriceCents: toCents(ticketPrice) };
}

function eventNotFound(id: string): NotFoundError {
  return new NotFoundError("EVENT_NOT_FOUND", `No event found with id ${id}`);
}

function duplicateCode(eventCode: string): ConflictError {
  return new ConflictError("DUPLICATE_EVENT_CODE", `An event with code ${eventCode} already exists`);
}
