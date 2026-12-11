import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Spinner } from '../../components/ui/Spinner'
import { getErrorMessage } from '../../lib/apiError'
import { formatDateTime, formatPrice } from '../../lib/format'
import type { EventItem } from '../../types/api'
import { searchEvents } from '../events/api'
import { AddSeatsModal } from './AddSeatsModal'
import { DeleteEventModal } from './DeleteEventModal'
import { EventFormModal } from './EventFormModal'

type OpenDialog =
  | { kind: 'create' }
  | { kind: 'edit' | 'addSeats' | 'delete'; event: EventItem }
  | null

/** Admin panel: create, edit and delete events, and add seats. */
export function AdminEventsPage() {
  // Same query as the dashboard with no filters, so both share one cache entry.
  const events = useQuery({ queryKey: ['events', {}], queryFn: () => searchEvents({}) })
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const close = () => setDialog(null)

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage events</h1>
          <p className="text-sm text-slate-600">Upcoming events, soonest first.</p>
        </div>
        <Button onClick={() => setDialog({ kind: 'create' })}>New event</Button>
      </div>

      {events.isPending && <Spinner label="Loading events…" />}
      {events.isError && <ErrorAlert message={getErrorMessage(events.error)} />}
      {events.isSuccess && events.data.length === 0 && (
        <p className="rounded-lg bg-white p-8 text-center text-slate-600 shadow-sm ring-1 ring-slate-200">
          No upcoming events. Create one to get started.
        </p>
      )}
      {events.isSuccess && events.data.length > 0 && (
        <div className="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Seats</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.data.map((event) => (
                <tr key={event.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{event.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{event.eventCode}</td>
                  <td className="px-4 py-3 capitalize text-slate-600">{event.category}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">{formatDateTime(event.dateTime)}</td>
                  <td className="px-4 py-3 text-right text-slate-900">{formatPrice(event.ticketPrice)}</td>
                  <td className="px-4 py-3 text-right text-slate-900">{event.seatsAvailable}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" onClick={() => setDialog({ kind: 'edit', event })}>
                        Edit
                      </Button>
                      <Button variant="secondary" onClick={() => setDialog({ kind: 'addSeats', event })}>
                        Add seats
                      </Button>
                      <Button variant="danger" onClick={() => setDialog({ kind: 'delete', event })}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.kind === 'create' && <EventFormModal onClose={close} />}
      {dialog?.kind === 'edit' && <EventFormModal event={dialog.event} onClose={close} />}
      {dialog?.kind === 'addSeats' && <AddSeatsModal event={dialog.event} onClose={close} />}
      {dialog?.kind === 'delete' && <DeleteEventModal event={dialog.event} onClose={close} />}
    </section>
  )
}
