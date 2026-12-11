import { EventModel, type EventCategory, type EventDocument } from "./event.model.js";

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

/** Persistence port for events; services depend on this, not on Mongoose. */
export interface EventRepository {
  /** Throws DuplicateEventCodeError if the code is already used. */
  create(event: NewEvent): Promise<Event>;
  /** Events starting strictly after `now`, soonest first. */
  findUpcoming(now: Date): Promise<Event[]>;
  /** Returns null if no event has this id. Throws DuplicateEventCodeError on a code clash. */
  update(id: string, changes: EventChanges): Promise<Event | null>;
  /** Returns false if no event has this id. */
  delete(id: string): Promise<boolean>;
}

/** Raised when the unique event-code index rejects a write. */
export class DuplicateEventCodeError extends Error {}

const MONGO_DUPLICATE_KEY = 11000;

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

  async findUpcoming(now: Date): Promise<Event[]> {
    // $gt (not $gte): an event starting exactly now has already started.
    const docs = await EventModel.find({ dateTime: { $gt: now } }).sort({ dateTime: 1, eventCode: 1 });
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

/** Maps MongoDB's duplicate-key error (the unique eventCode index) to a domain error. */
function translateDuplicateKey(error: unknown): unknown {
  return (error as { code?: number }).code === MONGO_DUPLICATE_KEY ? new DuplicateEventCodeError() : error;
}
