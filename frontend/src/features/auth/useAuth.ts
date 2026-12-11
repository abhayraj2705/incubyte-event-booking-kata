import { createContext, useContext } from 'react'
import type { User } from '../../types/api'
import type { LoginInput, RegisterInput } from './api'

export interface AuthContextValue {
  user: User | null
  login(input: LoginInput): Promise<void>
  register(input: RegisterInput): Promise<void>
  logout(): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

/** The logged-in user and the actions that change it; provided by AuthProvider. */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
