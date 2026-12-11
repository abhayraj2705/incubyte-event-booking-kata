import { screen, within } from '@testing-library/react'
import { apiError } from '../../test/apiErrors'
import { makeBooking, makeEvent } from '../../test/fixtures'
import { TEST_USER, renderWithProviders, sessionFor } from '../../test/render'
import * as bookingsApi from './api'
import { MyBookingsPage } from './MyBookingsPage'

vi.mock('./api')

function renderPage() {
  return renderWithProviders(<MyBookingsPage />, { route: '/bookings', path: '/bookings', session: sessionFor(TEST_USER) })
}

/** The list item for the booking of the named event. */
async function bookingFor(name: string) {
  return (await screen.findByRole('heading', { name })).closest('li')!
}

describe('MyBookingsPage', () => {
  it('lists each booking with its event, tickets, total and status', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([
      makeBooking(),
      makeBooking({
        id: 'b2',
        status: 'cancelled',
        cancelledAt: '2030-05-02T10:00:00.000Z',
        event: makeEvent({ id: 'e2', name: 'Jazz Evening' }),
      }),
    ])
    renderPage()

    const rock = await bookingFor('Rock Night')
    expect(within(rock).getByText('2 tickets')).toBeInTheDocument()
    expect(within(rock).getByText('₹99.98')).toBeInTheDocument()
    expect(within(rock).getByText('Confirmed')).toBeInTheDocument()

    const jazz = await bookingFor('Jazz Evening')
    expect(within(jazz).getByText('Cancelled')).toBeInTheDocument()
  })

  it('offers to cancel only bookings that can still be cancelled', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([
      makeBooking(),
      makeBooking({ id: 'b2', status: 'cancelled', event: makeEvent({ id: 'e2', name: 'Jazz Evening' }) }),
      makeBooking({
        id: 'b3',
        event: makeEvent({ id: 'e3', name: 'Old Match', dateTime: '2020-01-01T10:00:00.000Z' }),
      }),
    ])
    renderPage()

    expect(within(await bookingFor('Rock Night')).getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    expect(within(await bookingFor('Jazz Evening')).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
    const old = await bookingFor('Old Match')
    expect(within(old).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
    expect(within(old).getByText('Started')).toBeInTheDocument()
  })

  it('shows a booking whose event was deleted', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([makeBooking({ event: null })])
    renderPage()

    const item = await bookingFor('Event no longer available')
    expect(within(item).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })

  it('cancels a booking after confirmation and reloads the list', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([makeBooking()])
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue(makeBooking({ status: 'cancelled' }))
    const { user } = renderPage()

    await user.click(within(await bookingFor('Rock Night')).getByRole('button', { name: /cancel/i }))
    const dialog = screen.getByRole('dialog', { name: /cancel this booking/i })
    await user.click(within(dialog).getByRole('button', { name: /yes, cancel/i }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(bookingsApi.cancelBooking).toHaveBeenCalledWith('b1')
    expect(bookingsApi.listMyBookings).toHaveBeenCalledTimes(2)
  })

  it('keeps the booking when the user changes their mind', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([makeBooking()])
    const { user } = renderPage()

    await user.click(within(await bookingFor('Rock Night')).getByRole('button', { name: /cancel/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /keep booking/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(bookingsApi.cancelBooking).not.toHaveBeenCalled()
  })

  it('shows the error when cancelling fails', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([makeBooking()])
    vi.mocked(bookingsApi.cancelBooking).mockRejectedValue(
      apiError(409, 'EVENT_ALREADY_STARTED', 'The event has already started'),
    )
    const { user } = renderPage()

    await user.click(within(await bookingFor('Rock Night')).getByRole('button', { name: /cancel/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /yes, cancel/i }))

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(
      'The event has already started',
    )
  })

  it('has an empty state that links to the events', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([])
    renderPage()

    expect(await screen.findByText(/you have no bookings yet/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse events/i })).toHaveAttribute('href', '/')
  })
})
