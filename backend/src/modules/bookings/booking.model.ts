import { Schema, Types, model } from "mongoose";
import { BOOKING_STATUSES, type BookingStatus } from "./booking.domain.js";

export interface BookingRecord {
  user: Types.ObjectId;
  event: Types.ObjectId;
  tickets: number;
  /** Ticket price at booking time x tickets, in cents. Never recalculated. */
  totalPriceCents: number;
  bookedAt: Date;
  status: BookingStatus;
  cancelledAt?: Date;
}

const bookingSchema = new Schema<BookingRecord>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    tickets: { type: Number, required: true, min: 1 },
    totalPriceCents: { type: Number, required: true, min: 0 },
    bookedAt: { type: Date, required: true },
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    cancelledAt: { type: Date },
  },
  { timestamps: true },
);

export const BookingModel = model<BookingRecord>("Booking", bookingSchema);
