import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { AppDialog } from '@/components/AppDialog'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { getErrorMessage } from '@/lib/apiError'
import { formatPrice } from '@/lib/format'
import type { BookingWithEvent } from '@/types/api'
import { cancelBooking } from './api'

interface CancelBookingModalProps {
  booking: BookingWithEvent
  onClose(): void
}

/** Confirms and performs a cancellation; the seats go back to the event. */
export function CancelBookingModal({ booking, onClose }: CancelBookingModalProps) {
  const queryClient = useQueryClient()
  const cancellation = useMutation({
    mutationFn: () => cancelBooking(booking.id),
    onSuccess: () => {
      toast.success('Booking cancelled', { description: 'Your seats have been released.' })
      onClose()
    },
    // The booking's status and the event's seats may both have changed.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] })
      void queryClient.invalidateQueries({ queryKey: ['events'] })
    },
  })

  const ticketsLabel = booking.tickets === 1 ? '1 ticket' : `${booking.tickets} tickets`

  return (
    <AppDialog
      title="Cancel this booking?"
      description={
        <>
          Your {ticketsLabel} for <span className="font-medium text-foreground">{booking.event?.name}</span> (
          {formatPrice(booking.totalPrice)}) will be released for others to book. This cannot be undone.
        </>
      }
      onClose={onClose}
    >
      <ErrorAlert message={cancellation.isError ? getErrorMessage(cancellation.error) : null} />
      <DialogFooter className="gap-2 sm:gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Keep booking
        </Button>
        <Button type="button" variant="destructive" className="bg-destructive text-white hover:bg-destructive/90" disabled={cancellation.isPending} onClick={() => cancellation.mutate()}>
          {cancellation.isPending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
          {cancellation.isPending ? 'Cancelling…' : 'Yes, cancel booking'}
        </Button>
      </DialogFooter>
    </AppDialog>
  )
}
