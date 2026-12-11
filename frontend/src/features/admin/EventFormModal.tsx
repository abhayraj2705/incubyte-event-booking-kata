import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm, type Resolver } from 'react-hook-form'
import { toast } from 'sonner'
import { Loader2Icon } from 'lucide-react'
import { AppDialog } from '@/components/AppDialog'
import { ErrorAlert } from '@/components/feedback/ErrorAlert'
import { FormField } from '@/components/form/FormField'
import { SelectField } from '@/components/form/SelectField'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { getErrorMessage } from '@/lib/apiError'
import { EVENT_CATEGORIES, type EventItem } from '@/types/api'
import { createEvent, updateEvent } from './api'
import {
  createEventSchema,
  editEventSchema,
  toEventDetails,
  toFormValues,
  toNewEvent,
  type EventFormValues,
} from './eventForm'
import { useRefreshEvents } from './useRefreshEvents'

interface EventFormModalProps {
  /** The event to edit; omitted to create a new one. */
  event?: EventItem
  onClose(): void
}

const EMPTY: EventFormValues = {
  eventCode: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
}

/** Creates an event, or edits one. Seats are set only on creation; afterwards use "Add seats". */
export function EventFormModal({ event, onClose }: EventFormModalProps) {
  const refreshEvents = useRefreshEvents()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(event ? editEventSchema : createEventSchema) as Resolver<EventFormValues>,
    defaultValues: event ? toFormValues(event) : EMPTY,
  })

  const save = useMutation({
    mutationFn: (values: EventFormValues) =>
      event ? updateEvent(event.id, toEventDetails(values)) : createEvent(toNewEvent(values)),
    onSuccess: (saved) => {
      toast.success(event ? `Saved ${saved.name}` : `Created ${saved.name}`)
      refreshEvents()
      onClose()
    },
  })

  return (
    <AppDialog
      title={event ? `Edit ${event.name}` : 'Create event'}
      description={
        event
          ? 'Update the event details. To change capacity, use “Add seats”.'
          : 'Fill in the details. Users can book as soon as the event is created.'
      }
      onClose={onClose}
      className="sm:max-w-lg"
    >
      <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate className="space-y-4">
        <ErrorAlert message={save.isError ? getErrorMessage(save.error) : null} />
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Event code" placeholder="e.g. ROCK-2027" error={errors.eventCode?.message} {...register('eventCode')} />
          <SelectField
            label="Category"
            placeholder="Select…"
            options={EVENT_CATEGORIES}
            error={errors.category?.message}
            {...register('category')}
          />
        </div>
        <FormField label="Name" placeholder="e.g. Rock Night" error={errors.name?.message} {...register('name')} />
        <FormField label="Venue" placeholder="e.g. City Arena, Mumbai" error={errors.venue?.message} {...register('venue')} />
        <FormField label="Date and time" type="datetime-local" error={errors.dateTime?.message} {...register('dateTime')} />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Ticket price"
            type="number"
            min={0}
            step="0.01"
            error={errors.ticketPrice?.message}
            {...register('ticketPrice')}
          />
          {!event && (
            <FormField
              label="Seats"
              type="number"
              min={0}
              step={1}
              error={errors.seatsAvailable?.message}
              {...register('seatsAvailable')}
            />
          )}
        </div>
        <DialogFooter className="gap-2 pt-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
            {save.isPending ? 'Saving…' : event ? 'Save changes' : 'Save event'}
          </Button>
        </DialogFooter>
      </form>
    </AppDialog>
  )
}
