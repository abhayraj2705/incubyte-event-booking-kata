import { useMutation } from '@tanstack/react-query'
import { ArmchairIcon, Loader2Icon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { AppDialog } from '@/components/AppDialog'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { FormField } from '@/components/form/FormField'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { getErrorMessage } from '@/lib/apiError'
import type { EventItem } from '@/types/api'
import { addSeats } from './api'
import { useRefreshEvents } from './useRefreshEvents'

export function AddSeatsModal({ event, onClose }: { event: EventItem; onClose(): void }) {
  const refreshEvents = useRefreshEvents()
  const [input, setInput] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const seats = Number(input)

  const adding = useMutation({
    mutationFn: () => addSeats(event.id, seats),
    onSuccess: (updated) => {
      toast.success(`Added ${seats} ${seats === 1 ? 'seat' : 'seats'} to ${updated.name}`, {
        description: `${updated.seatsAvailable} seats are now available.`,
      })
      refreshEvents()
      onClose()
    },
  })

  const onSubmit = (formEvent: FormEvent) => {
    formEvent.preventDefault()
    // Same rule as the backend's addSeatsSchema.
    const error = input.trim() !== '' && Number.isInteger(seats) && seats >= 1 ? null : 'Add at least 1 seat'
    setValidationError(error)
    if (!error) adding.mutate()
  }

  return (
    <AppDialog
      title={`Add seats to ${event.name}`}
      description={`${event.seatsAvailable} ${event.seatsAvailable === 1 ? 'seat is' : 'seats are'} available right now. New seats can be booked immediately.`}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <ErrorAlert message={adding.isError ? getErrorMessage(adding.error) : null} />
        <FormField
          label="Seats to add"
          type="number"
          icon={ArmchairIcon}
          min={1}
          step={1}
          placeholder="e.g. 50"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          error={validationError ?? undefined}
        />
        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={adding.isPending}>
            {adding.isPending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
            Add seats
          </Button>
        </DialogFooter>
      </form>
    </AppDialog>
  )
}
