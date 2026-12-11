import { useQuery } from '@tanstack/react-query'
import { ArmchairIcon, CalendarDaysIcon, CalendarPlusIcon, PencilIcon, PlusIcon, Trash2Icon, TicketXIcon } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { PageHeader } from '@/components/feedback/PageHeader'
import { StatCard } from '@/components/feedback/StatCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getErrorMessage } from '@/lib/apiError'
import { formatDate, formatPrice, formatTime } from '@/lib/format'
import type { EventItem } from '@/types/api'
import { CATEGORY_STYLES } from '../events/categoryStyle'
import { searchEvents } from '../events/api'
import { AddSeatsModal } from './AddSeatsModal'
import { DeleteEventModal } from './DeleteEventModal'
import { EventFormModal } from './EventFormModal'

type OpenDialog =
  | { kind: 'create' }
  | { kind: 'edit' | 'addSeats' | 'delete'; event: EventItem }
  | null

const seatsFormat = new Intl.NumberFormat('en-IN')

/** Admin panel: create, edit and delete events, and add seats. */
export function AdminEventsPage() {
  // Same query as the dashboard with no filters, so both share one cache entry.
  const events = useQuery({ queryKey: ['events', {}], queryFn: () => searchEvents({}) })
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const close = () => setDialog(null)
  const newEvent = () => setDialog({ kind: 'create' })

  return (
    <section className="space-y-8">
      <PageHeader
        title="Manage events"
        description="Upcoming events, soonest first. Create events, adjust details and add seats."
        actions={
          <Button onClick={newEvent}>
            <PlusIcon aria-hidden="true" />
            New event
          </Button>
        }
      />

      {events.isSuccess && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={CalendarDaysIcon} label="Upcoming events" value={String(events.data.length)} />
          <StatCard
            icon={ArmchairIcon}
            label="Seats available"
            value={seatsFormat.format(events.data.reduce((sum, e) => sum + e.seatsAvailable, 0))}
          />
          <StatCard
            icon={TicketXIcon}
            label="Sold out"
            value={String(events.data.filter((e) => e.seatsAvailable === 0).length)}
          />
        </div>
      )}

      {events.isPending && (
        <div role="status" aria-label="Loading events" className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      )}
      {events.isError && <ErrorAlert message={getErrorMessage(events.error)} />}
      {events.isSuccess && events.data.length === 0 && (
        <EmptyState
          icon={CalendarPlusIcon}
          title="No upcoming events"
          description="Create the first event so users can start booking."
          action={
            <Button onClick={newEvent}>
              <PlusIcon aria-hidden="true" />
              New event
            </Button>
          }
        />
      )}
      {events.isSuccess && events.data.length > 0 && (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="pl-5">Event</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Seats</TableHead>
                <TableHead className="pr-5 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.data.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  onEdit={() => setDialog({ kind: 'edit', event })}
                  onAddSeats={() => setDialog({ kind: 'addSeats', event })}
                  onDelete={() => setDialog({ kind: 'delete', event })}
                />
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {dialog?.kind === 'create' && <EventFormModal onClose={close} />}
      {dialog?.kind === 'edit' && <EventFormModal event={dialog.event} onClose={close} />}
      {dialog?.kind === 'addSeats' && <AddSeatsModal event={dialog.event} onClose={close} />}
      {dialog?.kind === 'delete' && <DeleteEventModal event={dialog.event} onClose={close} />}
    </section>
  )
}

interface EventRowProps {
  event: EventItem
  onEdit(): void
  onAddSeats(): void
  onDelete(): void
}

function EventRow({ event, onEdit, onAddSeats, onDelete }: EventRowProps) {
  const { icon: CategoryIcon, gradient } = CATEGORY_STYLES[event.category]
  return (
    <TableRow>
      <TableCell className="py-3 pl-5">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white ${gradient}`}>
            <CategoryIcon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="font-medium">{event.name}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {event.category} · {event.venue}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className="font-mono text-xs text-muted-foreground">{event.eventCode}</TableCell>
      <TableCell className="whitespace-nowrap">
        <p>{formatDate(event.dateTime)}</p>
        <p className="text-xs text-muted-foreground">{formatTime(event.dateTime)}</p>
      </TableCell>
      <TableCell className="text-right tabular-nums">{formatPrice(event.ticketPrice)}</TableCell>
      <TableCell className="text-right">
        {event.seatsAvailable === 0 ? (
          <Badge variant="destructive">Sold out</Badge>
        ) : (
          <span className="tabular-nums">{event.seatsAvailable}</span>
        )}
      </TableCell>
      <TableCell className="pr-5">
        <div className="flex justify-end gap-1.5">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <PencilIcon aria-hidden="true" />
            Edit
          </Button>
          <Button variant="outline" size="sm" onClick={onAddSeats}>
            <ArmchairIcon aria-hidden="true" />
            Add seats
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={onDelete}>
            <Trash2Icon aria-hidden="true" />
            Delete
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
