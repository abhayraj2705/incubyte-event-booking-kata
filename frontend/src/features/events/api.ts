import { http } from '../../lib/http'
import type { EventCategory, EventItem } from '../../types/api'

/** Query parameters of GET /events/search; every filter is optional. */
export interface EventFilters {
  name?: string
  venue?: string
  category?: EventCategory
  /** ISO date-time, inclusive. */
  from?: string
  /** ISO date-time, inclusive. */
  to?: string
  minPrice?: number
  maxPrice?: number
}

/** Upcoming events matching the filters, soonest first. */
export async function searchEvents(filters: EventFilters): Promise<EventItem[]> {
  const { data } = await http.get<EventItem[]>('/events/search', { params: filters })
  return data
}
