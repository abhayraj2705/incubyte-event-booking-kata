import { isDuplicateKeyError } from "../../shared/mongo.js";
import type { TransactionSession } from "../../shared/transaction.js";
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
  findById(id: string, session?: TransactionSession): Promise<Event | null>;
  /**
   * Atomically takes `tickets` seats, but only if at least that many remain and the
   * event starts after `now`. Returns the updated event, or null if the condition
   * did not hold (or the event does not exist).
   */
  reserveSeats(id: string, tickets: number, now: Date, session?: TransactionSession): Promise<Event | null>;
  /**
   * Events starting strictly after `now` that match every given criterion, soonest
   * first. An event starting exactly at `now` has already started and is excluded.
   */
  search(criteria: EventSearchCriteria, now: Date): Promise<Event[]>;
  /** Returns seats from a cancelled booking (atomic increment). */
  releaseSeats(id: string, tickets: number, session?: TransactionSession): Promise<void>;
  /** Atomically increases the seats. Returns the updated event, or null if it does not exist. */
  addSeats(id: string, seats: number): Promise<Event | null>;
  /** Returns null if no event has this id. Throws DuplicateEventCodeError on a code clash. */
  update(id: string, changes: EventChanges): Promise<Event | null>;
  /** Returns false if no event has this id. */
  delete(id: string, session?: TransactionSession): Promise<boolean>;
}

/** Raised when the unique event-code index rejects a write. */
export class DuplicateEventCodeError extends Error {}

/** Maps a stored event document to the application's Event. */
export function toEvent(doc: EventDocument): Event {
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

  async findById(id: string, session?: TransactionSession): Promise<Event | null> {
    const doc = await EventModel.findById(id).session(session ?? null);
    return doc ? toEvent(doc) : null;
  }

  async reserveSeats(id: string, tickets: number, now: Date, session?: TransactionSession): Promise<Event | null> {
    // The check and the decrement are one atomic operation on one document, so two
    // concurrent bookings can never both take the last seat.
    const doc = await EventModel.findOneAndUpdate(
      { _id: id, seatsAvailable: { $gte: tickets }, dateTime: { $gt: now } },
      { $inc: { seatsAvailable: -tickets } },
      { returnDocument: "after", session: session ?? null },
    );
    return doc ? toEvent(doc) : null;
  }

  async releaseSeats(id: string, tickets: number, session?: TransactionSession): Promise<void> {
    await EventModel.updateOne({ _id: id }, { $inc: { seatsAvailable: tickets } }, { session });
  }

  async addSeats(id: string, seats: number): Promise<Event | null> {
    // $inc is atomic, so simultaneous additions (and bookings) never overwrite each other.
    const doc = await EventModel.findByIdAndUpdate(id, { $inc: { seatsAvailable: seats } }, { returnDocument: "after" });
    return doc ? toEvent(doc) : null;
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

  async delete(id: string, session?: TransactionSession): Promise<boolean> {
    return (await EventModel.findByIdAndDelete(id, { session })) !== null;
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
