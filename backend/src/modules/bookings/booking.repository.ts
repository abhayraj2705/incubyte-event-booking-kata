import { Types, type HydratedDocument } from "mongoose";
import type { BookingStatus, NewBooking } from "./booking.domain.js";
import type { TransactionSession } from "../../shared/transaction.js";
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
}

/** Persistence port for bookings; services depend on this, not on Mongoose. */
export interface BookingRepository {
  create(booking: NewBooking, session?: TransactionSession): Promise<Booking>;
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
}
