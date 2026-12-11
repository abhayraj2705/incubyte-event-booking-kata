import { isAxiosError } from 'axios'
import type { ApiErrorBody } from '../types/api'

const GENERIC_MESSAGE = 'Something went wrong. Please try again.'

function isApiErrorBody(data: unknown): data is ApiErrorBody {
  if (typeof data !== 'object' || data === null || !('error' in data)) return false
  const error = (data as { error: unknown }).error
  return typeof error === 'object' && error !== null && typeof (error as { message?: unknown }).message === 'string'
}

/** Turns anything thrown by an API call into a message fit to show the user. */
export function getErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) return GENERIC_MESSAGE
  if (!error.response) return 'Cannot reach the server. Please try again.'
  return isApiErrorBody(error.response.data) ? error.response.data.error.message : GENERIC_MESSAGE
}
