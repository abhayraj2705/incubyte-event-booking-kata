import { screen } from '@testing-library/react'
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { http } from '../../lib/http'
import { TEST_USER, renderWithProviders, sessionFor } from '../../test/render'
import { useAuth } from './AuthContext'
import { loadSession } from './session'

/** Shows who is logged in and makes an API call on demand. */
function Probe() {
  const { user, logout } = useAuth()
  return (
    <div>
      <p>{user ? `logged in as ${user.name}` : 'logged out'}</p>
      <button onClick={() => void http.get('/bookings/me').catch(() => undefined)}>call api</button>
      <button onClick={logout}>log out</button>
    </div>
  )
}

const originalAdapter = http.defaults.adapter
let lastRequest: InternalAxiosRequestConfig | undefined

function respondWith(status: number): AxiosAdapter {
  return async (config) => {
    lastRequest = config
    const response = { data: {}, status, statusText: '', headers: {}, config }
    if (status >= 400) throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, undefined, response)
    return response
  }
}

describe('AuthProvider', () => {
  afterEach(() => {
    http.defaults.adapter = originalAdapter
    lastRequest = undefined
  })

  it('restores the saved session on load', () => {
    renderWithProviders(<Probe />, { session: sessionFor(TEST_USER) })

    expect(screen.getByText('logged in as Asha')).toBeInTheDocument()
  })

  it('sends the token with API requests', async () => {
    http.defaults.adapter = respondWith(200)
    const { user } = renderWithProviders(<Probe />, { session: sessionFor(TEST_USER) })

    await user.click(screen.getByRole('button', { name: 'call api' }))

    expect(lastRequest?.headers.Authorization).toBe(`Bearer ${sessionFor(TEST_USER).token}`)
  })

  it('logs out and forgets the session', async () => {
    const { user } = renderWithProviders(<Probe />, { session: sessionFor(TEST_USER) })

    await user.click(screen.getByRole('button', { name: 'log out' }))

    expect(screen.getByText('logged out')).toBeInTheDocument()
    expect(loadSession()).toBeNull()
  })

  it('logs out when the API rejects the token', async () => {
    http.defaults.adapter = respondWith(401)
    const { user } = renderWithProviders(<Probe />, { session: sessionFor(TEST_USER) })

    await user.click(screen.getByRole('button', { name: 'call api' }))

    expect(await screen.findByText('logged out')).toBeInTheDocument()
    expect(loadSession()).toBeNull()
  })
})
