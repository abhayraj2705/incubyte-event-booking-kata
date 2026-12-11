import { screen } from '@testing-library/react'
import { AppRoutes } from './AppRoutes'
import * as bookingsApi from './features/bookings/api'
import * as eventsApi from './features/events/api'
import { TEST_ADMIN, TEST_USER, renderWithProviders, sessionFor } from './test/render'

vi.mock('./features/events/api')
vi.mock('./features/bookings/api')

beforeEach(() => {
  vi.mocked(eventsApi.searchEvents).mockResolvedValue([])
  vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([])
})

function renderApp(route: string, session?: ReturnType<typeof sessionFor>) {
  return renderWithProviders(<AppRoutes />, { route, path: '*', session })
}

describe('App routes', () => {
  it('sends a logged-out visitor to the login page', async () => {
    renderApp('/')

    expect(await screen.findByRole('heading', { name: /log in to your account/i })).toBeInTheDocument()
  })

  it('shows a user the dashboard with links to events and their bookings, but not admin', async () => {
    renderApp('/', sessionFor(TEST_USER))

    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
    const nav = screen.getByRole('navigation')
    expect(nav).toHaveTextContent('Asha')
    expect(screen.getByRole('link', { name: /^events$/i })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: /my bookings/i })).toHaveAttribute('href', '/bookings')
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument()
  })

  it('shows an admin the admin link and page', async () => {
    renderApp('/admin', sessionFor(TEST_ADMIN))

    expect(await screen.findByRole('heading', { name: /manage events/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /admin/i })).toHaveAttribute('href', '/admin')
  })

  it('opens My Bookings', async () => {
    renderApp('/bookings', sessionFor(TEST_USER))

    expect(await screen.findByRole('heading', { name: /my bookings/i })).toBeInTheDocument()
  })

  it('logs out back to the login page', async () => {
    const { user } = renderApp('/', sessionFor(TEST_USER))

    await user.click(await screen.findByRole('button', { name: /log out/i }))

    expect(await screen.findByRole('heading', { name: /log in to your account/i })).toBeInTheDocument()
  })

  it('sends a logged-in user away from the login page', async () => {
    renderApp('/login', sessionFor(TEST_USER))

    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
  })

  it('sends unknown addresses to the dashboard', async () => {
    renderApp('/no-such-page', sessionFor(TEST_USER))

    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument()
  })
})
