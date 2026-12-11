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

/** Converts the filter form into API search parameters, leaving out empty fields. */
export function toEventFilters(_values: FilterFormValues): EventFilters {
  return {}
}
