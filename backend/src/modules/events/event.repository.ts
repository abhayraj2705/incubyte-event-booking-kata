import { isDuplicateKeyError } from "../../shared/mongo.js";
import type { QueryFilter } from "mongoose";
import { EventModel, type EventCategory, type EventDocument, type EventRecord } from "./event.model.js";

/** An event as the application sees it. Prices are in cents. */
export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  ticketPriceCents: number;
  seatsAvailable: number;
}

export type NewEvent = Omit<Event, "id">;

/** Fields an admin may edit directly; seats are managed by dedicated operations. */
export type EventChanges = Partial<Omit<NewEvent, "seatsAvailable">>;

/** Search filters in storage terms (prices in cents). All are optional. */
export interface EventSearchCriteria {
  name?: string;
  venue?: string;
  category?: EventCategory;
  from?: Date;
  to?: Date;
  minPriceCents?: number;
  maxPriceCents?: number;
}

/** Persistence port for events; services depend on this, not on Mongoose. */
export interface EventRepository {
  /** Throws DuplicateEventCodeError if the code is already used. */
  create(event: NewEvent): Promise<Event>;
  findById(id: string): Promise<Event | null>;
  /** Overwrites the seat count. */
  setSeats(id: string, seatsAvailable: number): Promise<void>;
  /**
   * Events starting strictly after `now` that match every given criterion, soonest
   * first. An event starting exactly at `now` has already started and is excluded.
   */
  search(criteria: EventSearchCriteria, now: Date): Promise<Event[]>;
  /** Returns null if no event has this id. Throws DuplicateEventCodeError on a code clash. */
  update(id: string, changes: EventChanges): Promise<Event | null>;
  /** Returns false if no event has this id. */
  delete(id: string): Promise<boolean>;
}

/** Raised when the unique event-code index rejects a write. */
export class DuplicateEventCodeError extends Error {}

function toEvent(doc: EventDocument): Event {
  return {
    id: doc.id as string,
    eventCode: doc.eventCode,
    name: doc.name,
    venue: doc.venue,
    category: doc.category,
    dateTime: doc.dateTime,
    ticketPriceCents: doc.ticketPriceCents,
    seatsAvailable: doc.seatsAvailable,
  };
}

export class MongoEventRepository implements EventRepository {
  async create(event: NewEvent): Promise<Event> {
    try {
      return toEvent(await EventModel.create(event));
    } catch (error) {
      throw translateDuplicateKey(error);
    }
  }

  async findById(id: string): Promise<Event | null> {
    const doc = await EventModel.findById(id);
    return doc ? toEvent(doc) : null;
  }

  async setSeats(id: string, seatsAvailable: number): Promise<void> {
    await EventModel.updateOne({ _id: id }, { $set: { seatsAvailable } });
  }

  async search(criteria: EventSearchCriteria, now: Date): Promise<Event[]> {
    const filter: QueryFilter<EventRecord> = {
      dateTime: { $gt: now, ...(criteria.from && { $gte: criteria.from }), ...(criteria.to && { $lte: criteria.to }) },
    };
    if (criteria.name) filter.name = containsIgnoringCase(criteria.name);
    if (criteria.venue) filter.venue = containsIgnoringCase(criteria.venue);
    if (criteria.category) filter.category = criteria.category;
    if (criteria.minPriceCents !== undefined || criteria.maxPriceCents !== undefined) {
      filter.ticketPriceCents = {
        ...(criteria.minPriceCents !== undefined && { $gte: criteria.minPriceCents }),
        ...(criteria.maxPriceCents !== undefined && { $lte: criteria.maxPriceCents }),
      };
    }
    const docs = await EventModel.find(filter).sort({ dateTime: 1, eventCode: 1 });
    return docs.map(toEvent);
  }

  async update(id: string, changes: EventChanges): Promise<Event | null> {
    try {
      const doc = await EventModel.findByIdAndUpdate(
        id,
        { $set: changes },
        { returnDocument: "after", runValidators: true },
      );
      return doc ? toEvent(doc) : null;
    } catch (error) {
      throw translateDuplicateKey(error);
    }
  }

  async delete(id: string): Promise<boolean> {
    return (await EventModel.findByIdAndDelete(id)) !== null;
  }
}

/**
 * Case-insensitive "contains" match. User input is escaped so characters such as
 * "." or "(" are matched literally and can never form a malicious pattern.
 */
function containsIgnoringCase(text: string): RegExp {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

/** Maps a clash on the unique eventCode index to a domain error. */
function translateDuplicateKey(error: unknown): unknown {
  return isDuplicateKeyError(error) ? new DuplicateEventCodeError() : error;
}
