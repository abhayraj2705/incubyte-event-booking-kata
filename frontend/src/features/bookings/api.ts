import { http } from '../../lib/http'
import type { Booking, BookingWithEvent } from '../../types/api'

export async function bookEvent(eventId: string, tickets: number): Promise<Booking> {
  const { data } = await http.post<Booking>(`/events/${eventId}/book`, { tickets })
  return data
}

export async function listMyBookings(): Promise<BookingWithEvent[]> {
  const { data } = await http.get<BookingWithEvent[]>('/bookings/me')
  return data
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  const { data } = await http.post<Booking>(`/bookings/${bookingId}/cancel`)
  return data
}
