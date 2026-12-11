/** Response shapes of the backend API. Prices are in currency units, dates are ISO strings. */

export type Role = 'user' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface AuthResult {
  user: User
  token: string
}

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const
export type EventCategory = (typeof EVENT_CATEGORIES)[number]

export interface EventItem {
  id: string
  eventCode: string
  name: string
  venue: string
  category: EventCategory
  dateTime: string
  ticketPrice: number
  seatsAvailable: number
}

export type BookingStatus = 'confirmed' | 'cancelled'

export interface Booking {
  id: string
  eventId: string
  tickets: number
  totalPrice: number
  bookedAt: string
  status: BookingStatus
  cancelledAt?: string
}

/** A booking with its event; the event is null if it was deleted. */
export interface BookingWithEvent extends Booking {
  event: EventItem | null
}

/** Body of every error response. */
export interface ApiErrorBody {
  error: { code: string; message: string }
}
