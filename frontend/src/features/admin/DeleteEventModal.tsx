import { useMutation } from '@tanstack/react-query'
import { Loader2Icon, TriangleAlertIcon } from 'lucide-react'
import { toast } from 'sonner'
import { AppDialog } from '@/components/AppDialog'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { getErrorMessage } from '@/lib/apiError'
import type { EventItem } from '@/types/api'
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
    <AppDialog
      title={`Delete ${event.name}?`}
      description="This permanently removes the event. This cannot be undone."
      onClose={onClose}
    >
      <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>An event with confirmed bookings cannot be deleted. Ask its attendees to cancel first.</p>
      </div>
      <ErrorAlert message={deletion.isError ? getErrorMessage(deletion.error) : null} />
      <DialogFooter className="gap-2 sm:gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Keep event
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="bg-destructive text-white hover:bg-destructive/90"
          disabled={deletion.isPending}
          onClick={() => deletion.mutate()}
        >
          {deletion.isPending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
          {deletion.isPending ? 'Deleting…' : 'Delete event'}
        </Button>
      </DialogFooter>
    </AppDialog>
  )
}
