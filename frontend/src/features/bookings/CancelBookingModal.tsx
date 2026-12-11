import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Modal } from '../../components/ui/Modal'
import { getErrorMessage } from '../../lib/apiError'
import type { BookingWithEvent } from '../../types/api'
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
      toast.success('Booking cancelled')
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
    <Modal title="Cancel this booking?" onClose={onClose}>
      <div className="space-y-4">
        <ErrorAlert message={cancellation.isError ? getErrorMessage(cancellation.error) : null} />
        <p className="text-sm text-slate-600">
          Your {ticketsLabel} for <strong>{booking.event?.name}</strong> will be released for others to book.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Keep booking
          </Button>
          <Button variant="danger" disabled={cancellation.isPending} onClick={() => cancellation.mutate()}>
            {cancellation.isPending ? 'Cancelling…' : 'Yes, cancel booking'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
