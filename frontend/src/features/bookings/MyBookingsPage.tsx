import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Spinner } from '../../components/ui/Spinner'
import { getErrorMessage } from '../../lib/apiError'
import { useNow } from '../../lib/useNow'
import type { BookingWithEvent } from '../../types/api'
import { listMyBookings } from './api'
import { BookingRow } from './BookingRow'
import { CancelBookingModal } from './CancelBookingModal'

/** The logged-in user's bookings, newest first, with cancellation. */
export function MyBookingsPage() {
  const bookings = useQuery({ queryKey: ['bookings', 'me'], queryFn: listMyBookings })
  const [bookingToCancel, setBookingToCancel] = useState<BookingWithEvent | null>(null)
  const now = useNow()

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My bookings</h1>

      {bookings.isPending && <Spinner label="Loading your bookings…" />}
      {bookings.isError && <ErrorAlert message={getErrorMessage(bookings.error)} />}
      {bookings.isSuccess && bookings.data.length === 0 && (
        <div className="rounded-lg bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">You have no bookings yet.</p>
          <Link to="/" className="mt-2 inline-block font-semibold text-indigo-600 hover:text-indigo-500">
            Browse events
          </Link>
        </div>
      )}
      {bookings.isSuccess && bookings.data.length > 0 && (
        <ul className="space-y-3">
          {bookings.data.map((booking) => (
            <BookingRow key={booking.id} booking={booking} now={now} onCancel={setBookingToCancel} />
          ))}
        </ul>
      )}

      {bookingToCancel && <CancelBookingModal booking={bookingToCancel} onClose={() => setBookingToCancel(null)} />}
    </section>
  )
}
