import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Field } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { getErrorMessage } from '../../lib/apiError'
import type { EventItem } from '../../types/api'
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
      toast.success(`${updated.name} now has ${updated.seatsAvailable} seats available`)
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
    <Modal title={`Add seats to ${event.name}`} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <ErrorAlert message={adding.isError ? getErrorMessage(adding.error) : null} />
        <p className="text-sm text-slate-600">Currently {event.seatsAvailable} seats available.</p>
        <Field
          label="Seats to add"
          type="number"
          min={1}
          step={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          error={validationError ?? undefined}
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={adding.isPending}>
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  )
}
