import { Clock3Icon, MapPinIcon, TicketIcon, UsersIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, formatPrice, formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { EventItem } from '@/types/api'
import { eventAvailability } from '../bookings/bookingRules'
import { CATEGORY_STYLES } from './categoryStyle'
import { DateBadge } from './DateBadge'

interface EventCardProps {
  event: EventItem
  now: Date
  onBook(event: EventItem): void
}

/** Few enough seats that buyers should be nudged to hurry. */
const LOW_SEATS = 10

function seatsLabel(seats: number): string {
  if (seats === 0) return 'No seats left'
  return seats === 1 ? '1 seat left' : `${seats} seats left`
}

export function EventCard({ event, now, onBook }: EventCardProps) {
  const availability = eventAvailability(event, now)
  const { icon: CategoryIcon, gradient } = CATEGORY_STYLES[event.category]
  const lowSeats = availability === 'available' && event.seatsAvailable <= LOW_SEATS

  return (
    <Card className="group gap-0 py-0 transition-shadow hover:shadow-lg hover:shadow-primary/5">
      <article className="flex h-full flex-col">
        <div className={cn('relative h-28 bg-gradient-to-br', gradient)}>
          <CategoryIcon aria-hidden="true" className="absolute -right-3 -bottom-4 size-28 text-white/15" />
          <DateBadge iso={event.dateTime} className="absolute top-4 left-4" />
          <div className="absolute top-4 right-4">
            {availability === 'soldOut' && <Badge variant="destructive" className="bg-white text-destructive">Sold out</Badge>}
            {availability === 'started' && <Badge className="bg-amber-100 text-amber-900">Started</Badge>}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium tracking-wide text-primary uppercase">{event.category}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{event.eventCode}</span>
          </div>
          <h3 className="mt-1.5 text-lg leading-snug font-semibold">{event.name}</h3>

          <dl className="mt-3 mb-5 space-y-1.5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <dt>
                <Clock3Icon className="size-4" aria-hidden="true" />
                <span className="sr-only">When</span>
              </dt>
              <dd>
                {formatDate(event.dateTime)} · {formatTime(event.dateTime)}
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <dt>
                <MapPinIcon className="size-4" aria-hidden="true" />
                <span className="sr-only">Where</span>
              </dt>
              <dd className="truncate">{event.venue}</dd>
            </div>
          </dl>

          <div className="mt-auto flex items-end justify-between gap-3 border-t pt-4">
            <div>
              <p className="text-lg leading-tight font-semibold">
                <span>{formatPrice(event.ticketPrice)}</span>
                <span className="text-xs font-normal text-muted-foreground"> / ticket</span>
              </p>
              <p
                className={cn(
                  'mt-0.5 flex items-center gap-1 text-xs',
                  lowSeats ? 'font-medium text-amber-700' : 'text-muted-foreground',
                )}
              >
                <UsersIcon className="size-3.5" aria-hidden="true" />
                <span>{seatsLabel(event.seatsAvailable)}</span>
              </p>
            </div>
            <Button disabled={availability !== 'available'} onClick={() => onBook(event)}>
              <TicketIcon aria-hidden="true" />
              Book
            </Button>
          </div>
        </div>
      </article>
    </Card>
  )
}
