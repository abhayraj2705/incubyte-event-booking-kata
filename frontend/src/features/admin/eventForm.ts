import type { EventItem } from '../../types/api'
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

export function toNewEvent(_values: EventFormValues): NewEvent {
  return {} as NewEvent
}

export function toEventDetails(_values: EventFormValues): EventDetails {
  return {} as EventDetails
}

/** Prefills the edit form from an existing event. */
export function toFormValues(_event: EventItem): EventFormValues {
  return {} as EventFormValues
}
