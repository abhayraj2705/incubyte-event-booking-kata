import type { AuthResult } from '../../types/api'

export const SESSION_KEY = 'event-booking.session'

function isSession(value: unknown): value is AuthResult {
  if (typeof value !== 'object' || value === null) return false
  const { token, user } = value as Partial<AuthResult>
  return typeof token === 'string' && typeof user === 'object' && user !== null && typeof user.id === 'string'
}

/** The logged-in user and token, kept in localStorage so a reload stays logged in. */
export function loadSession(): AuthResult | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (raw === null) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return isSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveSession(session: AuthResult): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}
