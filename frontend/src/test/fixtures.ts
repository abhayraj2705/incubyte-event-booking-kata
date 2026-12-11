import type { BookingWithEvent, EventItem } from '../types/api'

export function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'e1',
    eventCode: 'ROCK-1',
    name: 'Rock Night',
    venue: 'City Arena',
    category: 'concert',
    dateTime: '2030-07-01T18:00:00.000Z',
    ticketPrice: 49.99,
    seatsAvailable: 10,
    ...overrides,
  }
}

export function makeBooking(overrides: Partial<BookingWithEvent> = {}): BookingWithEvent {
  return {
    id: 'b1',
    eventId: 'e1',
    tickets: 2,
    totalPrice: 99.98,
    bookedAt: '2030-05-01T10:00:00.000Z',
    status: 'confirmed',
    event: makeEvent(),
    ...overrides,
  }
}
