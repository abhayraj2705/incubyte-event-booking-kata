import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Field } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { getErrorMessage } from '../../lib/apiError'
import { formatPrice } from '../../lib/format'
import type { EventItem } from '../../types/api'
import { bookEvent } from '../bookings/api'

interface BookModalProps {
  event: EventItem
  onClose(): void
}

/** Same rule as the backend's TicketCount, plus the seats currently shown. */
function ticketError(tickets: number, seatsAvailable: number): string | null {
  if (!Number.isInteger(tickets) || tickets < 1) return 'Book at least 1 ticket'
  if (tickets > seatsAvailable) return seatsAvailable === 1 ? 'Only 1 seat left' : `Only ${seatsAvailable} seats left`
  return null
}

/** Asks how many tickets to book, shows the total and places the booking. */
export function BookModal({ event, onClose }: BookModalProps) {
  const queryClient = useQueryClient()
  const [input, setInput] = useState('1')
  const [validationError, setValidationError] = useState<string | null>(null)
  const tickets = Number(input)
  // Multiply whole cents so 3 x 49.99 is exactly 149.97.
  const total = Number.isInteger(tickets) && tickets > 0 ? (Math.round(event.ticketPrice * 100) * tickets) / 100 : 0

  const booking = useMutation({
    mutationFn: () => bookEvent(event.id, tickets),
    onSuccess: () => {
      toast.success(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event.name}`)
      void queryClient.invalidateQueries({ queryKey: ['bookings'] })
      onClose()
    },
    // Seats may have changed whether or not the booking went through.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  })

  const onSubmit = (formEvent: FormEvent) => {
    formEvent.preventDefault()
    const error = ticketError(tickets, event.seatsAvailable)
    setValidationError(error)
    if (!error) booking.mutate()
  }

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <ErrorAlert message={booking.isError ? getErrorMessage(booking.error) : null} />
        <p className="text-sm text-slate-600">
          {formatPrice(event.ticketPrice)} each · {event.seatsAvailable} available
        </p>
        <Field
          label="Tickets"
          type="number"
          min={1}
          max={event.seatsAvailable}
          step={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          error={validationError ?? undefined}
        />
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-sm font-medium text-slate-700">Total</span>
          <span className="text-xl font-bold text-slate-900">{formatPrice(total)}</span>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={booking.isPending}>
            {booking.isPending ? 'Booking…' : 'Confirm booking'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
