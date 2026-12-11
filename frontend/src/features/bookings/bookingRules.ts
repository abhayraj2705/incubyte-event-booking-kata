import type { BookingWithEvent, EventItem } from '../../types/api'

export type EventAvailability = 'available' | 'soldOut' | 'started'

/** Like the backend, an event starting exactly now counts as started. */
function hasStarted(dateTime: string, now: Date): boolean {
  return new Date(dateTime).getTime() <= now.getTime()
}

/** Mirrors the backend rules so the UI can hide actions the API would refuse. */
export function eventAvailability(event: EventItem, now: Date): EventAvailability {
  if (hasStarted(event.dateTime, now)) return 'started'
  if (event.seatsAvailable === 0) return 'soldOut'
  return 'available'
}

export function canBook(event: EventItem, now: Date): boolean {
  return eventAvailability(event, now) === 'available'
}

export function canCancel(booking: BookingWithEvent, now: Date): boolean {
  return booking.status === 'confirmed' && booking.event !== null && !hasStarted(booking.event.dateTime, now)
}
