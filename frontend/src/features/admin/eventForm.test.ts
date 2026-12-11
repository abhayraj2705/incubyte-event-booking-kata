import { makeEvent } from '../../test/fixtures'
import { toEventDetails, toFormValues, toNewEvent, type EventFormValues } from './eventForm'

const values: EventFormValues = {
  eventCode: ' jazz-1 ',
  name: ' Jazz Evening ',
  venue: 'Blue Hall',
  category: 'concert',
  dateTime: '2030-07-01T18:30',
  ticketPrice: '25.5',
  seatsAvailable: '100',
}

describe('toNewEvent', () => {
  it('converts the form into the create-event request', () => {
    expect(toNewEvent(values)).toEqual({
      eventCode: 'JAZZ-1',
      name: 'Jazz Evening',
      venue: 'Blue Hall',
      category: 'concert',
      dateTime: new Date(2030, 6, 1, 18, 30).toISOString(),
      ticketPrice: 25.5,
      seatsAvailable: 100,
    })
  })
})

describe('toEventDetails', () => {
  it('leaves seats out of an update', () => {
    expect(toEventDetails(values)).not.toHaveProperty('seatsAvailable')
    expect(toEventDetails(values)).toMatchObject({ eventCode: 'JAZZ-1', ticketPrice: 25.5 })
  })
})

describe('toFormValues', () => {
  it('prefills the form, showing the date in local time', () => {
    const event = makeEvent({ dateTime: new Date(2030, 6, 1, 18, 30).toISOString(), ticketPrice: 49.99 })

    expect(toFormValues(event)).toEqual({
      eventCode: 'ROCK-1',
      name: 'Rock Night',
      venue: 'City Arena',
      category: 'concert',
      dateTime: '2030-07-01T18:30',
      ticketPrice: '49.99',
    })
  })
})
