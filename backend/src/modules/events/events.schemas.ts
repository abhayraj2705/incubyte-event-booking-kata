import { z } from "zod";
import { hasAtMostTwoDecimals } from "../../shared/money.js";
import { EVENT_CATEGORIES } from "./event.model.js";

/** Codes are compared case-insensitively by storing them trimmed and upper-cased. */
const eventCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{3,20}$/, "Event code must be 3-20 letters, digits or hyphens");

export const createEventSchema = z.object({
  eventCode,
  name: z.string().trim().min(1, "Name is required").max(200),
  venue: z.string().trim().min(1, "Venue is required").max(200),
  category: z.enum(EVENT_CATEGORIES, `Category must be one of: ${EVENT_CATEGORIES.join(", ")}`),
  dateTime: z.iso
    .datetime({ offset: true, message: "dateTime must be an ISO 8601 date-time" })
    .transform((value) => new Date(value)),
  ticketPrice: z
    .number()
    .min(0, "Ticket price cannot be negative")
    .refine(hasAtMostTwoDecimals, "Ticket price can have at most 2 decimal places"),
  seatsAvailable: z.number().int("Seats must be a whole number").min(0, "Seats cannot be negative"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

/**
 * Partial update of an event's details. seatsAvailable is deliberately not
 * accepted (strict mode rejects it): seats only change through bookings,
 * cancellations and the add-seats endpoint, so they always stay consistent.
 */
export const updateEventSchema = createEventSchema
  .omit({ seatsAvailable: true })
  .partial()
  .strict()
  .refine((changes) => Object.keys(changes).length > 0, "Provide at least one field to update");

export type UpdateEventInput = z.infer<typeof updateEventSchema>;
