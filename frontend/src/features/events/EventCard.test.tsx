import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeEvent } from '../../test/fixtures'
import { EventCard } from './EventCard'

const NOW = new Date('2030-06-01T12:00:00.000Z')

describe('EventCard', () => {
  it('shows the event details and books it', async () => {
    const event = makeEvent()
    const onBook = vi.fn()
    render(<EventCard event={event} now={NOW} onBook={onBook} />)

    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
    expect(screen.getByText('ROCK-1')).toBeInTheDocument()
    expect(screen.getByText(/city arena/i)).toBeInTheDocument()
    expect(screen.getByText(/concert/i)).toBeInTheDocument()
    expect(screen.getByText('₹49.99')).toBeInTheDocument()
    expect(screen.getByText('10 seats left')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /book/i }))
    expect(onBook).toHaveBeenCalledWith(event)
  })

  it('says "1 seat left" for the last seat', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 1 })} now={NOW} onBook={vi.fn()} />)

    expect(screen.getByText('1 seat left')).toBeInTheDocument()
  })

  it('marks a sold-out event and disables booking', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} now={NOW} onBook={vi.fn()} />)

    expect(screen.getByText('Sold out')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /book/i })).toBeDisabled()
  })

  it('marks an event that has started and disables booking', () => {
    render(<EventCard event={makeEvent({ dateTime: NOW.toISOString() })} now={NOW} onBook={vi.fn()} />)

    expect(screen.getByText('Started')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /book/i })).toBeDisabled()
  })
})
