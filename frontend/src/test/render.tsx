import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from '../features/auth/AuthContext'
import { clearSession, saveSession } from '../features/auth/session'
import type { AuthResult, User } from '../types/api'

export const TEST_USER: User = { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'user' }
export const TEST_ADMIN: User = { id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'admin' }

export function sessionFor(user: User): AuthResult {
  return { user, token: `token-for-${user.id}` }
}

/** Shows where the router ended up, so tests can assert on redirects. */
function LocationProbe() {
  const location = useLocation()
  return <p data-testid="location">{location.pathname}</p>
}

interface Options {
  /** URL the router starts at. */
  route?: string
  /** Route pattern the element under test is mounted on. */
  path?: string
  /** Logged-in session; omitted means logged out. */
  session?: AuthResult
}

/** Renders an element inside the app's providers; any other URL renders a location probe. */
export function renderWithProviders(ui: ReactElement, { route = '/', path = '/', session }: Options = {}) {
  if (session) saveSession(session)
  else clearSession()

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  const result = render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path={path} element={ui} />
            <Route path="*" element={<LocationProbe />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
  return { user: userEvent.setup(), queryClient, ...result }
}
