import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Modal } from '../../components/ui/Modal'
import { getErrorMessage } from '../../lib/apiError'
import type { EventItem } from '../../types/api'
import { deleteEvent } from './api'
import { useRefreshEvents } from './useRefreshEvents'

export function DeleteEventModal({ event, onClose }: { event: EventItem; onClose(): void }) {
  const refreshEvents = useRefreshEvents()
  const deletion = useMutation({
    mutationFn: () => deleteEvent(event.id),
    onSuccess: () => {
      toast.success(`Deleted ${event.name}`)
      refreshEvents()
      onClose()
    },
  })

  return (
    <Modal title={`Delete ${event.name}?`} onClose={onClose}>
      <div className="space-y-4">
        <ErrorAlert message={deletion.isError ? getErrorMessage(deletion.error) : null} />
        <p className="text-sm text-slate-600">
          This cannot be undone. An event with confirmed bookings cannot be deleted.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Keep event
          </Button>
          <Button variant="danger" disabled={deletion.isPending} onClick={() => deletion.mutate()}>
            {deletion.isPending ? 'Deleting…' : 'Delete event'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
