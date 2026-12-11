import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Clock3Icon, Loader2Icon, MapPinIcon, MinusIcon, PlusIcon } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { AppDialog } from '@/components/AppDialog'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getErrorMessage } from '@/lib/apiError'
import { formatDate, formatPrice, formatTime } from '@/lib/format'
import type { EventItem } from '@/types/api'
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
  const inputId = useId()
  const [input, setInput] = useState('1')
  const [validationError, setValidationError] = useState<string | null>(null)
  const tickets = Number(input)
  const validCount = Number.isInteger(tickets) && tickets > 0
  // Multiply whole cents so 3 x 49.99 is exactly 149.97.
  const total = validCount ? (Math.round(event.ticketPrice * 100) * tickets) / 100 : 0

  const booking = useMutation({
    mutationFn: () => bookEvent(event.id, tickets),
    onSuccess: () => {
      toast.success(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event.name}`, {
        description: 'You can find it under My bookings.',
      })
      void queryClient.invalidateQueries({ queryKey: ['bookings'] })
      onClose()
    },
    // Seats may have changed whether or not the booking went through.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  })

  const step = (delta: number) => {
    const current = validCount ? tickets : 0
    setInput(String(Math.min(Math.max(current + delta, 1), event.seatsAvailable)))
    setValidationError(null)
  }

  const onSubmit = (formEvent: FormEvent) => {
    formEvent.preventDefault()
    const error = ticketError(tickets, event.seatsAvailable)
    setValidationError(error)
    if (!error) booking.mutate()
  }

  return (
    <AppDialog
      title={`Book ${event.name}`}
      description="Choose how many tickets you need. Seats are reserved as soon as you confirm."
      onClose={onClose}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <ErrorAlert message={booking.isError ? getErrorMessage(booking.error) : null} />

        <div className="space-y-1.5 rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <Clock3Icon className="size-4" aria-hidden="true" />
            {formatDate(event.dateTime)} · {formatTime(event.dateTime)}
          </p>
          <p className="flex items-center gap-2">
            <MapPinIcon className="size-4" aria-hidden="true" />
            {event.venue}
          </p>
        </div>

        <div className="grid gap-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor={inputId}>Tickets</Label>
            <span className="text-xs text-muted-foreground">{event.seatsAvailable} available</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              className="size-10"
              aria-label="Decrease quantity"
              disabled={validCount && tickets <= 1}
              onClick={() => step(-1)}
            >
              <MinusIcon aria-hidden="true" />
            </Button>
            <Input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={1}
              max={event.seatsAvailable}
              step={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-invalid={validationError ? true : undefined}
              aria-describedby={validationError ? `${inputId}-error` : undefined}
              className="h-10 [appearance:textfield] text-center text-base font-semibold tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              className="size-10"
              aria-label="Increase quantity"
              disabled={validCount && tickets >= event.seatsAvailable}
              onClick={() => step(1)}
            >
              <PlusIcon aria-hidden="true" />
            </Button>
          </div>
          {validationError && (
            <p id={`${inputId}-error`} className="text-xs font-medium text-destructive">
              {validationError}
            </p>
          )}
        </div>

        <div className="space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>{formatPrice(event.ticketPrice)} per ticket</span>
            <span>× {validCount ? tickets : 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">Total</span>
            <span className="text-2xl font-semibold tabular-nums">{formatPrice(total)}</span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={booking.isPending}>
            {booking.isPending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
            {booking.isPending ? 'Booking…' : 'Confirm booking'}
          </Button>
        </DialogFooter>
      </form>
    </AppDialog>
  )
}
