import { Types, type HydratedDocument } from "mongoose";
import type { BookingStatus, NewBooking } from "./booking.domain.js";
import type { TransactionSession } from "../../shared/transaction.js";
import { EventModel } from "../events/event.model.js";
import { toEvent, type Event } from "../events/event.repository.js";
import { BookingModel, type BookingRecord } from "./booking.model.js";

/** A stored booking as the application sees it. */
export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPriceCents: number;
  bookedAt: Date;
  status: BookingStatus;
  cancelledAt?: Date;
}

/** A booking together with its event (null if the event no longer exists). */
export interface BookingWithEvent extends Booking {
  event: Event | null;
}

/** Persistence port for bookings; services depend on this, not on Mongoose. */
export interface BookingRepository {
  create(booking: NewBooking, session?: TransactionSession): Promise<Booking>;
  findById(id: string, session?: TransactionSession): Promise<Booking | null>;
  /**
   * Atomically flips a *confirmed* booking to cancelled at `now`. Returns null if
   * the booking was not confirmed any more (e.g. a concurrent cancellation won).
   */
  markCancelled(id: string, now: Date, session?: TransactionSession): Promise<Booking | null>;
  /** Whether any booking for this event is still confirmed. */
  hasConfirmedForEvent(eventId: string, session?: TransactionSession): Promise<boolean>;
  /** All of a user's bookings with their events, newest first. */
  findByUserWithEvents(userId: string): Promise<BookingWithEvent[]>;
}

function toBooking(doc: HydratedDocument<BookingRecord>): Booking {
  return {
    id: doc.id as string,
    userId: doc.user.toString(),
    eventId: doc.event.toString(),
    tickets: doc.tickets,
    totalPriceCents: doc.totalPriceCents,
    bookedAt: doc.bookedAt,
    status: doc.status,
    ...(doc.cancelledAt && { cancelledAt: doc.cancelledAt }),
  };
}

export class MongoBookingRepository implements BookingRepository {
  async create(booking: NewBooking, session?: TransactionSession): Promise<Booking> {
    const { userId, eventId, ...rest } = booking;
    // The array form of create() is required to pass a session.
    const [doc] = await BookingModel.create(
      [{ ...rest, user: new Types.ObjectId(userId), event: new Types.ObjectId(eventId) }],
      { session: session ?? null },
    );
    return toBooking(doc!);
  }

  async findById(id: string, session?: TransactionSession): Promise<Booking | null> {
    const doc = await BookingModel.findById(id).session(session ?? null);
    return doc ? toBooking(doc) : null;
  }

  async markCancelled(id: string, now: Date, session?: TransactionSession): Promise<Booking | null> {
    // The status condition makes "check and cancel" one atomic step: only one
    // request can move a booking from confirmed to cancelled.
    const doc = await BookingModel.findOneAndUpdate(
      { _id: id, status: "confirmed" },
      { $set: { status: "cancelled", cancelledAt: now } },
      { returnDocument: "after", session: session ?? null },
    );
    return doc ? toBooking(doc) : null;
  }

  async hasConfirmedForEvent(eventId: string, session?: TransactionSession): Promise<boolean> {
    const found = await BookingModel.exists({ event: new Types.ObjectId(eventId), status: "confirmed" }).session(
      session ?? null,
    );
    return found !== null;
  }

  async findByUserWithEvents(userId: string): Promise<BookingWithEvent[]> {
    const docs = await BookingModel.find({ user: new Types.ObjectId(userId) }).sort({ bookedAt: -1, _id: -1 });
    const bookings = docs.map(toBooking);

    // One query for all the events, instead of one per booking.
    const eventIds = [...new Set(bookings.map((booking) => booking.eventId))];
    const events = await EventModel.find({ _id: { $in: eventIds } });
    const eventsById = new Map(events.map((event) => [event.id as string, toEvent(event)]));

    return bookings.map((booking) => ({ ...booking, event: eventsById.get(booking.eventId) ?? null }));
  }
}
