import { screen, within } from '@testing-library/react'
import { apiError } from '../../test/apiErrors'
import { makeBooking, makeEvent } from '../../test/fixtures'
import { TEST_USER, renderWithProviders, sessionFor } from '../../test/render'
import * as bookingsApi from '../bookings/api'
import * as eventsApi from './api'
import { DashboardPage } from './DashboardPage'

vi.mock('./api')
vi.mock('../bookings/api')

const ROCK = makeEvent()
const TECH = makeEvent({ id: 'e2', eventCode: 'TECH-1', name: 'Tech Summit', category: 'conference', seatsAvailable: 0 })

function renderDashboard() {
  return renderWithProviders(<DashboardPage />, { session: sessionFor(TEST_USER) })
}

describe('DashboardPage', () => {
  it('lists the upcoming events', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([ROCK, TECH])
    renderDashboard()

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tech Summit' })).toBeInTheDocument()
    expect(eventsApi.searchEvents).toHaveBeenCalledWith({})
  })

  it('says so when no event matches', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([])
    renderDashboard()

    expect(await screen.findByText(/no events match your search/i)).toBeInTheDocument()
  })

  it('shows an error when the events cannot be loaded', async () => {
    vi.mocked(eventsApi.searchEvents).mockRejectedValue(apiError(400, 'VALIDATION_ERROR', 'from must not be after to'))
    renderDashboard()

    expect(await screen.findByRole('alert')).toHaveTextContent('from must not be after to')
  })

  it('searches with the chosen filters', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([ROCK])
    const { user } = renderDashboard()
    await screen.findByRole('heading', { name: 'Rock Night' })

    await user.type(screen.getByLabelText(/^name$/i), 'rock')
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert')
    await user.type(screen.getByLabelText(/min price/i), '10')
    await user.click(screen.getByRole('button', { name: /search/i }))

    await vi.waitFor(() =>
      expect(eventsApi.searchEvents).toHaveBeenLastCalledWith({ name: 'rock', category: 'concert', minPrice: 10 }),
    )
  })

  it('books an event and reloads the list to show the new seat count', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([ROCK])
    vi.mocked(bookingsApi.bookEvent).mockResolvedValue(makeBooking())
    const { user } = renderDashboard()
    const card = (await screen.findByRole('heading', { name: 'Rock Night' })).closest('article')!

    await user.click(within(card).getByRole('button', { name: /book/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /confirm booking/i }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(bookingsApi.bookEvent).toHaveBeenCalledWith('e1', 1)
    expect(eventsApi.searchEvents).toHaveBeenCalledTimes(2)
  })
})
