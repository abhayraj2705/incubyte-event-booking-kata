import { createContext, useContext, type ReactNode } from 'react'
import type { User } from '../../types/api'
import type { LoginInput, RegisterInput } from './api'

interface AuthContextValue {
  user: User | null
  login(input: LoginInput): Promise<void>
  register(input: RegisterInput): Promise<void>
  logout(): void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const value: AuthContextValue = { user: null, login: async () => {}, register: async () => {}, logout: () => {} }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
