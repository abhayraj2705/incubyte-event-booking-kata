import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setAuthToken, setUnauthorizedHandler } from '../../lib/http'
import type { AuthResult } from '../../types/api'
import * as authApi from './api'
import { clearSession, loadSession, saveSession } from './session'
import { AuthContext, type AuthContextValue } from './useAuth'

/** Holds the logged-in user, keeps it in localStorage and gives the HTTP client its token. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<AuthResult | null>(() => {
    const saved = loadSession()
    setAuthToken(saved?.token ?? null)
    return saved
  })

  const start = useCallback((result: AuthResult) => {
    saveSession(result)
    setAuthToken(result.token)
    setSession(result)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setAuthToken(null)
    setSession(null)
    // Cached data belongs to the previous user.
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      login: async (input) => start(await authApi.login(input)),
      register: async (input) => start(await authApi.register(input)),
      logout,
    }),
    [session, start, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
