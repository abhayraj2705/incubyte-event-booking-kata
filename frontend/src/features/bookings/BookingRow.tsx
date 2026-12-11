import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { formatDateTime, formatPrice } from '../../lib/format'
import type { BookingWithEvent } from '../../types/api'
import { canCancel } from './bookingRules'

interface BookingRowProps {
  booking: BookingWithEvent
  now: Date
  onCancel(booking: BookingWithEvent): void
}

export function BookingRow({ booking, now, onCancel }: BookingRowProps) {
  const { event } = booking
  const started = event !== null && new Date(event.dateTime).getTime() <= now.getTime()

  return (
    <li className="flex flex-col gap-4 rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold text-slate-900">{event ? event.name : 'Event no longer available'}</h3>
          {booking.status === 'confirmed' ? <Badge tone="green">Confirmed</Badge> : <Badge>Cancelled</Badge>}
          {booking.status === 'confirmed' && started && <Badge tone="amber">Started</Badge>}
        </div>
        {event && (
          <p className="mt-1 text-sm text-slate-600">
            {formatDateTime(event.dateTime)} · {event.venue}
          </p>
        )}
        <p className="mt-1 text-xs text-slate-500">Booked {formatDateTime(booking.bookedAt)}</p>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-sm text-slate-600">{booking.tickets === 1 ? '1 ticket' : `${booking.tickets} tickets`}</p>
          <p className="text-lg font-bold text-slate-900">{formatPrice(booking.totalPrice)}</p>
        </div>
        {canCancel(booking, now) && (
          <Button variant="secondary" onClick={() => onCancel(booking)}>
            Cancel booking
          </Button>
        )}
      </div>
    </li>
  )
}
