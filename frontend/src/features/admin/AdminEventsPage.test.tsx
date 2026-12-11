import { fireEvent, screen, within } from '@testing-library/react'
import { apiError } from '../../test/apiErrors'
import { makeEvent } from '../../test/fixtures'
import { TEST_ADMIN, renderWithProviders, sessionFor } from '../../test/render'
import * as eventsApi from '../events/api'
import * as adminApi from './api'
import { AdminEventsPage } from './AdminEventsPage'

vi.mock('./api')
vi.mock('../events/api')

const ROCK = makeEvent()

function renderAdmin() {
  vi.mocked(eventsApi.searchEvents).mockResolvedValue([ROCK])
  return renderWithProviders(<AdminEventsPage />, { route: '/admin', path: '/admin', session: sessionFor(TEST_ADMIN) })
}

async function rowFor(name: string) {
  return (await screen.findByText(name, { selector: 'p' })).closest('tr')!
}

describe('AdminEventsPage', () => {
  it('lists the events with their code and seats', async () => {
    renderAdmin()

    const row = await rowFor('Rock Night')
    expect(within(row).getByText('ROCK-1')).toBeInTheDocument()
    expect(within(row).getByText('10')).toBeInTheDocument()
  })

  it('creates an event', async () => {
    vi.mocked(adminApi.createEvent).mockResolvedValue(makeEvent({ id: 'e2' }))
    const { user } = renderAdmin()
    await rowFor('Rock Night')

    await user.click(screen.getByRole('button', { name: /new event/i }))
    const dialog = screen.getByRole('dialog', { name: /create event/i })
    await user.type(within(dialog).getByLabelText(/event code/i), 'jazz-1')
    await user.type(within(dialog).getByLabelText(/^name$/i), 'Jazz Evening')
    await user.type(within(dialog).getByLabelText(/venue/i), 'Blue Hall')
    await user.selectOptions(within(dialog).getByLabelText(/category/i), 'concert')
    fireEvent.change(within(dialog).getByLabelText(/date and time/i), { target: { value: '2030-07-01T18:30' } })
    await user.type(within(dialog).getByLabelText(/ticket price/i), '25')
    await user.type(within(dialog).getByLabelText(/^seats$/i), '100')
    await user.click(within(dialog).getByRole('button', { name: /save/i }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(adminApi.createEvent).toHaveBeenCalledWith({
      eventCode: 'JAZZ-1',
      name: 'Jazz Evening',
      venue: 'Blue Hall',
      category: 'concert',
      dateTime: new Date(2030, 6, 1, 18, 30).toISOString(),
      ticketPrice: 25,
      seatsAvailable: 100,
    })
    expect(eventsApi.searchEvents).toHaveBeenCalledTimes(2)
  })

  it('validates the new event before sending it', async () => {
    const { user } = renderAdmin()
    await rowFor('Rock Night')

    await user.click(screen.getByRole('button', { name: /new event/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /save/i }))

    expect(await screen.findByText('Event code must be 3-20 letters, digits or hyphens')).toBeInTheDocument()
    expect(screen.getByText('Name is required')).toBeInTheDocument()
    expect(screen.getByText('Choose a category')).toBeInTheDocument()
    expect(adminApi.createEvent).not.toHaveBeenCalled()
  })

  it('shows an API refusal in the form', async () => {
    vi.mocked(adminApi.createEvent).mockRejectedValue(
      apiError(409, 'DUPLICATE_EVENT_CODE', 'An event with code ROCK-1 already exists'),
    )
    const { user } = renderAdmin()
    await rowFor('Rock Night')

    await user.click(screen.getByRole('button', { name: /new event/i }))
    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/event code/i), 'ROCK-1')
    await user.type(within(dialog).getByLabelText(/^name$/i), 'Rock Again')
    await user.type(within(dialog).getByLabelText(/venue/i), 'Arena')
    await user.selectOptions(within(dialog).getByLabelText(/category/i), 'concert')
    fireEvent.change(within(dialog).getByLabelText(/date and time/i), { target: { value: '2030-07-01T18:30' } })
    await user.type(within(dialog).getByLabelText(/ticket price/i), '10')
    await user.type(within(dialog).getByLabelText(/^seats$/i), '5')
    await user.click(within(dialog).getByRole('button', { name: /save/i }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('An event with code ROCK-1 already exists')
  })

  it('edits an event without touching its seats', async () => {
    vi.mocked(adminApi.updateEvent).mockResolvedValue(makeEvent({ name: 'Rock Night II' }))
    const { user } = renderAdmin()

    await user.click(within(await rowFor('Rock Night')).getByRole('button', { name: /edit/i }))
    const dialog = screen.getByRole('dialog', { name: /edit rock night/i })
    expect(within(dialog).queryByLabelText(/^seats$/i)).not.toBeInTheDocument()
    const name = within(dialog).getByLabelText(/^name$/i)
    expect(name).toHaveValue('Rock Night')

    await user.clear(name)
    await user.type(name, 'Rock Night II')
    await user.click(within(dialog).getByRole('button', { name: /save/i }))

    await vi.waitFor(() => expect(adminApi.updateEvent).toHaveBeenCalled())
    const [id, changes] = vi.mocked(adminApi.updateEvent).mock.calls[0]
    expect(id).toBe('e1')
    expect(changes).toMatchObject({ name: 'Rock Night II', eventCode: 'ROCK-1' })
    expect(changes).not.toHaveProperty('seatsAvailable')
  })

  it('adds seats to an event', async () => {
    vi.mocked(adminApi.addSeats).mockResolvedValue(makeEvent({ seatsAvailable: 15 }))
    const { user } = renderAdmin()

    await user.click(within(await rowFor('Rock Night')).getByRole('button', { name: /add seats/i }))
    const dialog = screen.getByRole('dialog', { name: /add seats to rock night/i })
    await user.type(within(dialog).getByLabelText(/seats to add/i), '5')
    await user.click(within(dialog).getByRole('button', { name: /^add seats$/i }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(adminApi.addSeats).toHaveBeenCalledWith('e1', 5)
  })

  it('requires at least one seat to add', async () => {
    const { user } = renderAdmin()

    await user.click(within(await rowFor('Rock Night')).getByRole('button', { name: /add seats/i }))
    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/seats to add/i), '0')
    await user.click(within(dialog).getByRole('button', { name: /^add seats$/i }))

    expect(await within(dialog).findByText('Add at least 1 seat')).toBeInTheDocument()
    expect(adminApi.addSeats).not.toHaveBeenCalled()
  })

  it('deletes an event after confirmation', async () => {
    vi.mocked(adminApi.deleteEvent).mockResolvedValue(undefined)
    const { user } = renderAdmin()

    await user.click(within(await rowFor('Rock Night')).getByRole('button', { name: /delete/i }))
    const dialog = screen.getByRole('dialog', { name: /delete rock night/i })
    await user.click(within(dialog).getByRole('button', { name: /delete event/i }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(adminApi.deleteEvent).toHaveBeenCalledWith('e1')
  })

  it('explains when an event with bookings cannot be deleted', async () => {
    vi.mocked(adminApi.deleteEvent).mockRejectedValue(
      apiError(409, 'EVENT_HAS_BOOKINGS', 'This event has confirmed bookings and cannot be deleted'),
    )
    const { user } = renderAdmin()

    await user.click(within(await rowFor('Rock Night')).getByRole('button', { name: /delete/i }))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: /delete event/i }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('has confirmed bookings')
  })
})
