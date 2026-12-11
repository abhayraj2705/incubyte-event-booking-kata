import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Spinner } from '../../components/ui/Spinner'
import { getErrorMessage } from '../../lib/apiError'
import { useNow } from '../../lib/useNow'
import type { EventItem } from '../../types/api'
import { searchEvents, type EventFilters } from './api'
import { BookModal } from './BookModal'
import { EventCard } from './EventCard'
import { FilterBar } from './FilterBar'

/** Upcoming events with search filters; each event can be booked from here. */
export function DashboardPage() {
  const [filters, setFilters] = useState<EventFilters>({})
  const [eventToBook, setEventToBook] = useState<EventItem | null>(null)
  const events = useQuery({ queryKey: ['events', filters], queryFn: () => searchEvents(filters) })
  const now = useNow()

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upcoming events</h1>
        <p className="text-sm text-slate-600">Find an event and book your tickets.</p>
      </div>

      <FilterBar onSearch={setFilters} />

      {events.isPending && <Spinner label="Loading events…" />}
      {events.isError && <ErrorAlert message={getErrorMessage(events.error)} />}
      {events.isSuccess && events.data.length === 0 && (
        <p className="rounded-lg bg-white p-8 text-center text-slate-600 shadow-sm ring-1 ring-slate-200">
          No events match your search.
        </p>
      )}
      {events.isSuccess && events.data.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.data.map((event) => (
            <EventCard key={event.id} event={event} now={now} onBook={setEventToBook} />
          ))}
        </div>
      )}

      {eventToBook && <BookModal event={eventToBook} onClose={() => setEventToBook(null)} />}
    </section>
  )
}
