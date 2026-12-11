import { Schema, model, type HydratedDocument } from "mongoose";

export const EVENT_CATEGORIES = ["concert", "conference", "sports", "theatre"] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface EventRecord {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  ticketPriceCents: number;
  seatsAvailable: number;
}

export type EventDocument = HydratedDocument<EventRecord>;

const eventSchema = new Schema<EventRecord>(
  {
    // The unique index enforces "no two events share a code", even under concurrent requests.
    eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    dateTime: { type: Date, required: true, index: true },
    ticketPriceCents: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

export const EventModel = model<EventRecord>("Event", eventSchema);
