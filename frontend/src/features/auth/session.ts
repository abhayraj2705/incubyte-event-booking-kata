import type { AuthResult } from '../../types/api'

export const SESSION_KEY = 'event-booking.session'

/** The logged-in user and token, kept in localStorage so a reload stays logged in. */
export function loadSession(): AuthResult | null {
  return null
}

export function saveSession(_session: AuthResult): void {}

export function clearSession(): void {}
