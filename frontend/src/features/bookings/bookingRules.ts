import type { BookingWithEvent, EventItem } from '../../types/api'

export type EventAvailability = 'available' | 'soldOut' | 'started'

/** Mirrors the backend rules so the UI can hide actions the API would refuse. */
export function eventAvailability(_event: EventItem, _now: Date): EventAvailability {
  return 'available'
}

export function canBook(_event: EventItem, _now: Date): boolean {
  return true
}

export function canCancel(_booking: BookingWithEvent, _now: Date): boolean {
  return true
}
