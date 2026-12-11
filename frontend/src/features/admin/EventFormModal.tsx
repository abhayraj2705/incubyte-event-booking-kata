import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm, type Resolver } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '../../components/ui/Button'
import { ErrorAlert } from '../../components/ui/ErrorAlert'
import { Field } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { SelectField } from '../../components/ui/SelectField'
import { getErrorMessage } from '../../lib/apiError'
import { EVENT_CATEGORIES, type EventItem } from '../../types/api'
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
    <Modal title={event ? `Edit ${event.name}` : 'Create event'} onClose={onClose}>
      <form onSubmit={handleSubmit((values) => save.mutate(values))} noValidate className="space-y-4">
        <ErrorAlert message={save.isError ? getErrorMessage(save.error) : null} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Event code" error={errors.eventCode?.message} {...register('eventCode')} />
          <SelectField
            label="Category"
            placeholder="Choose…"
            options={EVENT_CATEGORIES}
            error={errors.category?.message}
            {...register('category')}
          />
        </div>
        <Field label="Name" error={errors.name?.message} {...register('name')} />
        <Field label="Venue" error={errors.venue?.message} {...register('venue')} />
        <Field label="Date and time" type="datetime-local" error={errors.dateTime?.message} {...register('dateTime')} />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Ticket price"
            type="number"
            min={0}
            step="0.01"
            error={errors.ticketPrice?.message}
            {...register('ticketPrice')}
          />
          {!event && (
            <Field
              label="Seats"
              type="number"
              min={0}
              step={1}
              error={errors.seatsAvailable?.message}
              {...register('seatsAvailable')}
            />
          )}
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
