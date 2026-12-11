import { screen } from '@testing-library/react'
import { TEST_ADMIN, TEST_USER, renderWithProviders, sessionFor } from '../../test/render'
import { RequireAdmin, RequireAuth } from './guards'

describe('RequireAuth', () => {
  it('sends a logged-out visitor to the login page', () => {
    renderWithProviders(<RequireAuth><p>secret</p></RequireAuth>, { route: '/bookings', path: '/bookings' })

    expect(screen.queryByText('secret')).not.toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
  })

  it('shows the page to a logged-in user', () => {
    renderWithProviders(<RequireAuth><p>secret</p></RequireAuth>, {
      route: '/bookings',
      path: '/bookings',
      session: sessionFor(TEST_USER),
    })

    expect(screen.getByText('secret')).toBeInTheDocument()
  })
})

describe('RequireAdmin', () => {
  it('sends a regular user back to the events page', () => {
    renderWithProviders(<RequireAdmin><p>admin panel</p></RequireAdmin>, {
      route: '/admin',
      path: '/admin',
      session: sessionFor(TEST_USER),
    })

    expect(screen.queryByText('admin panel')).not.toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/)
  })

  it('sends a logged-out visitor to the login page', () => {
    renderWithProviders(<RequireAdmin><p>admin panel</p></RequireAdmin>, { route: '/admin', path: '/admin' })

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
  })

  it('shows the page to an admin', () => {
    renderWithProviders(<RequireAdmin><p>admin panel</p></RequireAdmin>, {
      route: '/admin',
      path: '/admin',
      session: sessionFor(TEST_ADMIN),
    })

    expect(screen.getByText('admin panel')).toBeInTheDocument()
  })
})
