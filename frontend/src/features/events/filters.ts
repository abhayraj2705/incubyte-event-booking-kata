import type { EventCategory } from '../../types/api'
import type { EventFilters } from './api'

/** Raw values of the filter form; every field is a string as typed by the user. */
export interface FilterFormValues {
  name: string
  venue: string
  category: string
  fromDate: string
  toDate: string
  minPrice: string
  maxPrice: string
}

export const EMPTY_FILTERS: FilterFormValues = {
  name: '',
  venue: '',
  category: '',
  fromDate: '',
  toDate: '',
  minPrice: '',
  maxPrice: '',
}

/** "2030-01-31" from a date input, as a local Date at the given time of day. */
function localDate(value: string, hours: number, minutes: number, seconds: number, ms: number): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day, hours, minutes, seconds, ms)
}

/** Converts the filter form into API search parameters, leaving out empty fields. */
export function toEventFilters(values: FilterFormValues): EventFilters {
  const filters: EventFilters = {}
  const name = values.name.trim()
  const venue = values.venue.trim()
  if (name) filters.name = name
  if (venue) filters.venue = venue
  if (values.category) filters.category = values.category as EventCategory
  // Date inputs pick whole days: include everything from the start of "from" to the end of "to".
  if (values.fromDate) filters.from = localDate(values.fromDate, 0, 0, 0, 0).toISOString()
  if (values.toDate) filters.to = localDate(values.toDate, 23, 59, 59, 999).toISOString()
  if (values.minPrice.trim()) filters.minPrice = Number(values.minPrice)
  if (values.maxPrice.trim()) filters.maxPrice = Number(values.maxPrice)
  return filters
}
