import { useQuery } from '@tanstack/react-query'
import { CalendarCheckIcon, TicketIcon, WalletIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { PageHeader } from '@/components/feedback/PageHeader'
import { StatCard } from '@/components/feedback/StatCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/apiError'
import { formatPrice } from '@/lib/format'
import { useNow } from '@/lib/useNow'
import type { BookingWithEvent } from '@/types/api'
import { listMyBookings } from './api'
import { BookingRow } from './BookingRow'
import { canCancel } from './bookingRules'
import { CancelBookingModal } from './CancelBookingModal'

function summarise(bookings: BookingWithEvent[], now: Date) {
  const confirmed = bookings.filter((b) => b.status === 'confirmed')
  const totalCents = confirmed.reduce((sum, b) => sum + Math.round(b.totalPrice * 100), 0)
  return {
    upcoming: bookings.filter((b) => canCancel(b, now)).length,
    tickets: confirmed.reduce((sum, b) => sum + b.tickets, 0),
    spent: formatPrice(totalCents / 100),
  }
}

/** The logged-in user's bookings, newest first, with cancellation. */
export function MyBookingsPage() {
  const bookings = useQuery({ queryKey: ['bookings', 'me'], queryFn: listMyBookings })
  const [bookingToCancel, setBookingToCancel] = useState<BookingWithEvent | null>(null)
  const now = useNow()

  return (
    <section className="space-y-8">
      <PageHeader title="My bookings" description="Your tickets, newest first. Cancel any time before the event starts." />

      {bookings.isPending && (
        <div role="status" aria-label="Loading your bookings" className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      )}
      {bookings.isError && <ErrorAlert message={getErrorMessage(bookings.error)} />}
      {bookings.isSuccess && bookings.data.length === 0 && (
        <EmptyState
          icon={TicketIcon}
          title="You have no bookings yet."
          description="When you book tickets for an event, they will show up here."
          action={
            <Button asChild>
              <Link to="/">Browse events</Link>
            </Button>
          }
        />
      )}
      {bookings.isSuccess && bookings.data.length > 0 && (
        <>
          <SummaryRow bookings={bookings.data} now={now} />
          <ul className="space-y-3">
            {bookings.data.map((booking) => (
              <BookingRow key={booking.id} booking={booking} now={now} onCancel={setBookingToCancel} />
            ))}
          </ul>
        </>
      )}

      {bookingToCancel && <CancelBookingModal booking={bookingToCancel} onClose={() => setBookingToCancel(null)} />}
    </section>
  )
}

function SummaryRow({ bookings, now }: { bookings: BookingWithEvent[]; now: Date }) {
  const { upcoming, tickets, spent } = summarise(bookings, now)
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard icon={CalendarCheckIcon} label="Upcoming bookings" value={String(upcoming)} />
      <StatCard icon={TicketIcon} label="Tickets confirmed" value={String(tickets)} />
      <StatCard icon={WalletIcon} label="Total spent" value={spent} />
    </div>
  )
}
