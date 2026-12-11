import { screen } from '@testing-library/react'
import { apiError } from '../../test/apiErrors'
import { TEST_USER, renderWithProviders, sessionFor } from '../../test/render'
import * as authApi from './api'
import { RegisterPage } from './RegisterPage'
import { loadSession } from './session'

vi.mock('./api')

function renderRegister() {
  return renderWithProviders(<RegisterPage />, { route: '/register', path: '/register' })
}

describe('RegisterPage', () => {
  it('requires a name and a password of at least 8 characters', async () => {
    const { user } = renderRegister()

    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'short')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('creates the account, logs in and goes to the events page', async () => {
    vi.mocked(authApi.register).mockResolvedValue(sessionFor(TEST_USER))
    const { user } = renderRegister()

    await user.type(screen.getByLabelText(/name/i), 'Asha')
    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret-pass')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByTestId('location')).toHaveTextContent('/')
    expect(authApi.register).toHaveBeenCalledWith({ name: 'Asha', email: 'asha@example.com', password: 'secret-pass' })
    expect(loadSession()).toEqual(sessionFor(TEST_USER))
  })

  it('shows the error returned by the API', async () => {
    vi.mocked(authApi.register).mockRejectedValue(
      apiError(409, 'EMAIL_ALREADY_REGISTERED', 'The email asha@example.com is already registered'),
    )
    const { user } = renderRegister()

    await user.type(screen.getByLabelText(/name/i), 'Asha')
    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret-pass')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('already registered')
  })

  it('links to the login page', () => {
    renderRegister()

    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login')
  })
})
