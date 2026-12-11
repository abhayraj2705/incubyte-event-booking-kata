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

/** Optional ISO date-time from a query string, converted to a Date. */
const queryDate = z.iso
  .datetime({ offset: true, message: "Dates must be ISO 8601 date-times" })
  .transform((value) => new Date(value));

/** Optional non-negative amount from a query string ("49.99" -> 49.99). */
const queryPrice = z.coerce.number("Prices must be numbers").min(0, "Prices cannot be negative");

/**
 * Query parameters for GET /api/events/search. Every filter is optional;
 * ranges are inclusive and must not be inverted.
 */
export const searchEventsSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z.enum(EVENT_CATEGORIES, `Category must be one of: ${EVENT_CATEGORIES.join(", ")}`).optional(),
    from: queryDate.optional(),
    to: queryDate.optional(),
    minPrice: queryPrice.optional(),
    maxPrice: queryPrice.optional(),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { message: "from must not be after to", path: ["from"] })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: "minPrice must not be greater than maxPrice",
    path: ["minPrice"],
  });

export type SearchEventsInput = z.infer<typeof searchEventsSchema>;

/** Body of POST /api/events/:id/add-seats: a whole number of seats to add, at least 1. */
export const addSeatsSchema = z.object({
  seats: z.number().int("Seats must be a whole number").min(1, "Add at least 1 seat"),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
