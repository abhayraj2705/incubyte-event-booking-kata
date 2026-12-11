import { useQuery } from '@tanstack/react-query'
import { CalendarSearchIcon } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { PageHeader } from '@/components/feedback/PageHeader'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/apiError'
import { useNow } from '@/lib/useNow'
import type { EventItem } from '@/types/api'
import { searchEvents, type EventFilters } from './api'
import { BookModal } from './BookModal'
import { EventCard } from './EventCard'
import { FilterBar } from './FilterBar'

function EventGridSkeleton() {
  return (
    <div role="status" aria-label="Loading events" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <Card key={i} className="gap-0 py-0">
          <Skeleton className="h-28 rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex justify-between pt-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

/** Upcoming events with search filters; each event can be booked from here. */
export function DashboardPage() {
  const [filters, setFilters] = useState<EventFilters>({})
  const [eventToBook, setEventToBook] = useState<EventItem | null>(null)
  const events = useQuery({ queryKey: ['events', filters], queryFn: () => searchEvents(filters) })
  const now = useNow()
  const count = events.data?.length

  return (
    <section className="space-y-8">
      <PageHeader
        title="Upcoming events"
        description="Discover concerts, conferences, sports and theatre — and book your seats in seconds."
        actions={
          count !== undefined && (
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              {count === 1 ? '1 event' : `${count} events`}
            </span>
          )
        }
      />

      <FilterBar onSearch={setFilters} />

      {events.isPending && <EventGridSkeleton />}
      {events.isError && <ErrorAlert message={getErrorMessage(events.error)} />}
      {events.isSuccess && events.data.length === 0 && (
        <EmptyState
          icon={CalendarSearchIcon}
          title="No events match your search."
          description="Try a different name or venue, widen the dates or price range, or reset the filters."
        />
      )}
      {events.isSuccess && events.data.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.data.map((event) => (
            <EventCard key={event.id} event={event} now={now} onBook={setEventToBook} />
          ))}
        </div>
      )}

      {eventToBook && <BookModal event={eventToBook} onClose={() => setEventToBook(null)} />}
    </section>
  )
}
