import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { formatDateTime, formatPrice } from '../../lib/format'
import type { EventItem } from '../../types/api'
import { eventAvailability } from '../bookings/bookingRules'

interface EventCardProps {
  event: EventItem
  now: Date
  onBook(event: EventItem): void
}

function seatsLabel(seats: number): string {
  if (seats === 0) return 'No seats left'
  return seats === 1 ? '1 seat left' : `${seats} seats left`
}

export function EventCard({ event, now, onBook }: EventCardProps) {
  const availability = eventAvailability(event, now)

  return (
    <article className="flex flex-col rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">{event.category}</span>
        {availability === 'soldOut' && <Badge tone="red">Sold out</Badge>}
        {availability === 'started' && <Badge tone="amber">Started</Badge>}
      </div>
      <h3 className="mt-2 text-lg font-semibold text-slate-900">{event.name}</h3>
      <p className="font-mono text-xs text-slate-500">{event.eventCode}</p>
      <dl className="mt-3 space-y-1 text-sm text-slate-600">
        <div className="flex gap-2">
          <dt className="sr-only">When</dt>
          <dd>{formatDateTime(event.dateTime)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="sr-only">Where</dt>
          <dd>{event.venue}</dd>
        </div>
      </dl>
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div>
          <p className="text-lg font-bold text-slate-900">{formatPrice(event.ticketPrice)}</p>
          <p className="text-xs text-slate-500">{seatsLabel(event.seatsAvailable)}</p>
        </div>
        <Button disabled={availability !== 'available'} onClick={() => onBook(event)}>
          Book
        </Button>
      </div>
    </article>
  )
}
