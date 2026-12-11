import type { BookingWithEvent, EventItem } from '../../types/api'
import { canBook, canCancel, eventAvailability } from './bookingRules'

const NOW = new Date('2026-06-01T12:00:00.000Z')

function event(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'e1',
    eventCode: 'ROCK-1',
    name: 'Rock Night',
    venue: 'Arena',
    category: 'concert',
    dateTime: '2026-07-01T18:00:00.000Z',
    ticketPrice: 49.99,
    seatsAvailable: 10,
    ...overrides,
  }
}

function booking(overrides: Partial<BookingWithEvent> = {}): BookingWithEvent {
  return {
    id: 'b1',
    eventId: 'e1',
    tickets: 2,
    totalPrice: 99.98,
    bookedAt: '2026-05-01T10:00:00.000Z',
    status: 'confirmed',
    event: event(),
    ...overrides,
  }
}

describe('eventAvailability', () => {
  it('is available when the event is in the future and has seats', () => {
    expect(eventAvailability(event(), NOW)).toBe('available')
  })

  it('is sold out when no seats are left', () => {
    expect(eventAvailability(event({ seatsAvailable: 0 }), NOW)).toBe('soldOut')
  })

  it('is started when the event starts exactly now', () => {
    expect(eventAvailability(event({ dateTime: NOW.toISOString() }), NOW)).toBe('started')
  })

  it('reports started before sold out', () => {
    expect(eventAvailability(event({ dateTime: '2026-05-01T00:00:00.000Z', seatsAvailable: 0 }), NOW)).toBe('started')
  })
})

describe('canBook', () => {
  it('allows booking an available event', () => {
    expect(canBook(event(), NOW)).toBe(true)
  })

  it('refuses a sold-out event', () => {
    expect(canBook(event({ seatsAvailable: 0 }), NOW)).toBe(false)
  })

  it('refuses an event that has started', () => {
    expect(canBook(event({ dateTime: '2026-05-31T12:00:00.000Z' }), NOW)).toBe(false)
  })
})

describe('canCancel', () => {
  it('allows cancelling a confirmed booking for a future event', () => {
    expect(canCancel(booking(), NOW)).toBe(true)
  })

  it('refuses a booking that is already cancelled', () => {
    expect(canCancel(booking({ status: 'cancelled' }), NOW)).toBe(false)
  })

  it('refuses once the event has started', () => {
    expect(canCancel(booking({ event: event({ dateTime: NOW.toISOString() }) }), NOW)).toBe(false)
  })

  it('refuses when the event no longer exists', () => {
    expect(canCancel(booking({ event: null }), NOW)).toBe(false)
  })
})
