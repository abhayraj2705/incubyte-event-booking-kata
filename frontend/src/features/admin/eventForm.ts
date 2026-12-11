import { z } from 'zod'
import { EVENT_CATEGORIES, type EventCategory, type EventItem } from '../../types/api'
import type { EventDetails, NewEvent } from './api'

/** Raw values of the event form, as typed; seatsAvailable exists only when creating. */
export interface EventFormValues {
  eventCode: string
  name: string
  venue: string
  category: string
  /** Value of a datetime-local input, e.g. "2030-07-01T18:30", in local time. */
  dateTime: string
  ticketPrice: string
  seatsAvailable?: string
}

// Same rules and messages as the backend's events.schemas.ts where they overlap.
export const editEventSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{3,20}$/, 'Event code must be 3-20 letters, digits or hyphens'),
  name: z.string().trim().min(1, 'Name is required').max(200),
  venue: z.string().trim().min(1, 'Venue is required').max(200),
  category: z.enum(EVENT_CATEGORIES, 'Choose a category'),
  dateTime: z.string().min(1, 'Choose a date and time'),
  ticketPrice: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter a price of 0 or more with at most 2 decimals'),
})

export const createEventSchema = editEventSchema.extend({
  seatsAvailable: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Seats must be a whole number of 0 or more'),
})

export function toEventDetails(values: EventFormValues): EventDetails {
  return {
    eventCode: values.eventCode.trim().toUpperCase(),
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category as EventCategory,
    // A datetime-local value has no zone, so the Date constructor reads it as local time.
    dateTime: new Date(values.dateTime).toISOString(),
    ticketPrice: Number(values.ticketPrice),
  }
}

export function toNewEvent(values: EventFormValues): NewEvent {
  return { ...toEventDetails(values), seatsAvailable: Number(values.seatsAvailable) }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** An ISO date-time as a datetime-local value in the browser's time zone. */
function toLocalInput(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Prefills the edit form from an existing event. */
export function toFormValues(event: EventItem): EventFormValues {
  return {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: toLocalInput(event.dateTime),
    ticketPrice: String(event.ticketPrice),
  }
}
