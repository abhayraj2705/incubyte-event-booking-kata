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

/** Persistence port for events; services depend on this, not on Mongoose. */
export interface EventRepository {
  /** Throws DuplicateEventCodeError if the code is already used. */
  create(event: NewEvent): Promise<Event>;
  /** Events starting strictly after `now`, soonest first. */
  findUpcoming(now: Date): Promise<Event[]>;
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
      if ((error as { code?: number }).code === MONGO_DUPLICATE_KEY) throw new DuplicateEventCodeError();
      throw error;
    }
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    // $gt (not $gte): an event starting exactly now has already started.
    const docs = await EventModel.find({ dateTime: { $gt: now } }).sort({ dateTime: 1, eventCode: 1 });
    return docs.map(toEvent);
  }
}
