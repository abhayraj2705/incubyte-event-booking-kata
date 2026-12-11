import { screen } from '@testing-library/react'
import { apiError } from '../../test/apiErrors'
import { TEST_USER, renderWithProviders, sessionFor } from '../../test/render'
import * as authApi from './api'
import { LoginPage } from './LoginPage'
import { loadSession } from './session'

vi.mock('./api')

function renderLogin() {
  return renderWithProviders(<LoginPage />, { route: '/login', path: '/login' })
}

describe('LoginPage', () => {
  it('shows validation errors and does not call the API for an empty form', async () => {
    const { user } = renderLogin()

    await user.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByText('Email must be a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('logs in, remembers the session and goes to the events page', async () => {
    vi.mocked(authApi.login).mockResolvedValue(sessionFor(TEST_USER))
    const { user } = renderLogin()

    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret-pass')
    await user.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByTestId('location')).toHaveTextContent('/')
    expect(authApi.login).toHaveBeenCalledWith({ email: 'asha@example.com', password: 'secret-pass' })
    expect(loadSession()).toEqual(sessionFor(TEST_USER))
  })

  it('shows the error returned by the API', async () => {
    vi.mocked(authApi.login).mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'))
    const { user } = renderLogin()

    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'wrong-pass')
    await user.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
    expect(loadSession()).toBeNull()
  })

  it('links to the registration page', () => {
    renderLogin()

    expect(screen.getByRole('link', { name: /create an account/i })).toHaveAttribute('href', '/register')
  })
})
