import { http } from '../../lib/http'
import type { EventCategory, EventItem } from '../../types/api'

export interface EventDetails {
  eventCode: string
  name: string
  venue: string
  category: EventCategory
  /** ISO date-time. */
  dateTime: string
  ticketPrice: number
}

export interface NewEvent extends EventDetails {
  seatsAvailable: number
}

export async function createEvent(input: NewEvent): Promise<EventItem> {
  const { data } = await http.post<EventItem>('/events', input)
  return data
}

/** Seats cannot be edited here: they change only through bookings and addSeats(). */
export async function updateEvent(id: string, changes: Partial<EventDetails>): Promise<EventItem> {
  const { data } = await http.put<EventItem>(`/events/${id}`, changes)
  return data
}

export async function addSeats(id: string, seats: number): Promise<EventItem> {
  const { data } = await http.post<EventItem>(`/events/${id}/add-seats`, { seats })
  return data
}

export async function deleteEvent(id: string): Promise<void> {
  await http.delete(`/events/${id}`)
}
