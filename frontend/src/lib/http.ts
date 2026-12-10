import axios from 'axios'

/**
 * Single Axios instance used by every feature's api.ts.
 * The base URL comes from VITE_API_URL so the same build can target local or deployed APIs.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})
