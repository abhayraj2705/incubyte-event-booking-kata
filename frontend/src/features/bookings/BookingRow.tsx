import { CalendarXIcon, Clock3Icon, MapPinIcon, XIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, formatDateTime, formatPrice, formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { BookingWithEvent } from '@/types/api'
import { DateBadge } from '../events/DateBadge'
import { canCancel } from './bookingRules'

interface BookingRowProps {
  booking: BookingWithEvent
  now: Date
  onCancel(booking: BookingWithEvent): void
}

export function BookingRow({ booking, now, onCancel }: BookingRowProps) {
  const { event } = booking
  const cancelled = booking.status === 'cancelled'
  const started = event !== null && new Date(event.dateTime).getTime() <= now.getTime()

  return (
    <li>
      <Card className={cn('flex-row items-center gap-5 p-5 max-sm:flex-col max-sm:items-start', cancelled && 'bg-muted/40')}>
        {event ? (
          <DateBadge iso={event.dateTime} className={cn(cancelled && 'opacity-50')} />
        ) : (
          <div aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <CalendarXIcon className="size-6" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={cn('text-base font-semibold', cancelled && 'text-muted-foreground')}>
              {event ? event.name : 'Event no longer available'}
            </h3>
            {cancelled ? (
              <Badge variant="outline" className="text-muted-foreground">Cancelled</Badge>
            ) : (
              <Badge className="bg-emerald-100 text-emerald-800">Confirmed</Badge>
            )}
            {!cancelled && started && <Badge className="bg-amber-100 text-amber-900">Started</Badge>}
          </div>
          {event && (
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock3Icon className="size-4" aria-hidden="true" />
                {formatDate(event.dateTime)} · {formatTime(event.dateTime)}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPinIcon className="size-4" aria-hidden="true" />
                {event.venue}
              </span>
            </div>
          )}
          <p className="mt-1.5 text-xs text-muted-foreground">
            Booked {formatDateTime(booking.bookedAt)}
            {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
          </p>
        </div>

        <div className="flex items-center gap-5 max-sm:w-full max-sm:justify-between">
          <div className="text-right max-sm:text-left">
            <p className="text-xs text-muted-foreground">{booking.tickets === 1 ? '1 ticket' : `${booking.tickets} tickets`}</p>
            <p className={cn('text-lg font-semibold tabular-nums', cancelled && 'text-muted-foreground line-through')}>
              {formatPrice(booking.totalPrice)}
            </p>
          </div>
          {canCancel(booking, now) && (
            <Button variant="outline" className="text-destructive hover:bg-destructive/5 hover:text-destructive" onClick={() => onCancel(booking)}>
              <XIcon aria-hidden="true" />
              Cancel booking
            </Button>
          )}
        </div>
      </Card>
    </li>
  )
}
