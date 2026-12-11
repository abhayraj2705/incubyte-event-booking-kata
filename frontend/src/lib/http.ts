import axios, { isAxiosError } from 'axios'

/**
 * Single Axios instance used by every feature's api.ts.
 * The base URL comes from VITE_API_URL so the same build can target local or deployed APIs.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})

// Set synchronously by AuthProvider, so even the first request after a reload carries the token.
let authToken: string | null = null
let onUnauthorized: (() => void) | null = null

export function setAuthToken(token: string | null): void {
  authToken = token
}

/** Called when the API rejects the current token (expired or invalid). */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

http.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`
  return config
})

http.interceptors.response.use(undefined, (error: unknown) => {
  // A 401 without a token is a failed login, not an expired session.
  if (authToken && isAxiosError(error) && error.response?.status === 401) onUnauthorized?.()
  return Promise.reject(error)
})
