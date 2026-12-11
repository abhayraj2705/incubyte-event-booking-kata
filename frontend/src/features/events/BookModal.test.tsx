import { screen } from '@testing-library/react'
import { apiError } from '../../test/apiErrors'
import { makeBooking, makeEvent } from '../../test/fixtures'
import { TEST_USER, renderWithProviders, sessionFor } from '../../test/render'
import * as bookingsApi from '../bookings/api'
import { BookModal } from './BookModal'

vi.mock('../bookings/api')

function renderModal(onClose = vi.fn()) {
  const utils = renderWithProviders(<BookModal event={makeEvent()} onClose={onClose} />, {
    session: sessionFor(TEST_USER),
  })
  return { ...utils, onClose, tickets: screen.getByLabelText(/tickets/i) }
}

describe('BookModal', () => {
  it('shows the total for the chosen number of tickets', async () => {
    const { user, tickets } = renderModal()

    expect(screen.getByRole('dialog', { name: /book rock night/i })).toBeInTheDocument()
    expect(screen.getByText('₹49.99')).toBeInTheDocument()

    await user.clear(tickets)
    await user.type(tickets, '3')

    expect(screen.getByText('₹149.97')).toBeInTheDocument()
  })

  it('does not allow more tickets than seats left', async () => {
    const { user, tickets } = renderModal()

    await user.clear(tickets)
    await user.type(tickets, '11')
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(await screen.findByText('Only 10 seats left')).toBeInTheDocument()
    expect(bookingsApi.bookEvent).not.toHaveBeenCalled()
  })

  it('requires at least one whole ticket', async () => {
    const { user, tickets } = renderModal()

    await user.clear(tickets)
    await user.type(tickets, '0')
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(await screen.findByText('Book at least 1 ticket')).toBeInTheDocument()
    expect(bookingsApi.bookEvent).not.toHaveBeenCalled()
  })

  it('books the tickets and closes', async () => {
    vi.mocked(bookingsApi.bookEvent).mockResolvedValue(makeBooking())
    const { user, tickets, onClose } = renderModal()

    await user.clear(tickets)
    await user.type(tickets, '2')
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalled())
    expect(bookingsApi.bookEvent).toHaveBeenCalledWith('e1', 2)
  })

  it('shows the error from the API and stays open', async () => {
    vi.mocked(bookingsApi.bookEvent).mockRejectedValue(
      apiError(409, 'INSUFFICIENT_SEATS', 'Only 1 seat is left for this event'),
    )
    const { user, onClose } = renderModal()

    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat is left for this event')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes on cancel without booking', async () => {
    const { user, onClose } = renderModal()

    await user.click(screen.getByRole('button', { name: /^cancel$/i }))

    expect(onClose).toHaveBeenCalled()
    expect(bookingsApi.bookEvent).not.toHaveBeenCalled()
  })
})
