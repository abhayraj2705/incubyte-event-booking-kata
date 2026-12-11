import type { AuthResult } from '../../types/api'
import { SESSION_KEY, clearSession, loadSession, saveSession } from './session'

const session: AuthResult = {
  token: 'jwt-token',
  user: { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'user' },
}

describe('session storage', () => {
  beforeEach(() => localStorage.clear())

  it('returns the saved session', () => {
    saveSession(session)

    expect(loadSession()).toEqual(session)
  })

  it('returns null when nothing is saved', () => {
    expect(loadSession()).toBeNull()
  })

  it('returns null after the session is cleared', () => {
    saveSession(session)
    clearSession()

    expect(loadSession()).toBeNull()
  })

  it('ignores stored data that is not a session', () => {
    localStorage.setItem(SESSION_KEY, '{not json')
    expect(loadSession()).toBeNull()

    localStorage.setItem(SESSION_KEY, JSON.stringify({ token: 42 }))
    expect(loadSession()).toBeNull()
  })
})
