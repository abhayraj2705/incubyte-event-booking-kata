import type { EventItem } from '../../types/api'

interface EventCardProps {
  event: EventItem
  now: Date
  onBook(event: EventItem): void
}

export function EventCard(_props: EventCardProps) {
  return null
}
