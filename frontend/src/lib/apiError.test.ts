import { AxiosError, AxiosHeaders } from 'axios'
import { getErrorMessage } from './apiError'

function axiosError(status: number | undefined, data?: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() }
  const response =
    status === undefined
      ? undefined
      : { status, statusText: '', headers: {}, config, data }
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, undefined, response)
}

describe('getErrorMessage', () => {
  it('uses the message from the API error body', () => {
    const error = axiosError(409, { error: { code: 'EVENT_SOLD_OUT', message: 'This event is sold out' } })

    expect(getErrorMessage(error)).toBe('This event is sold out')
  })

  it('explains a request that got no response', () => {
    expect(getErrorMessage(axiosError(undefined))).toBe('Cannot reach the server. Please try again.')
  })

  it('falls back to a generic message for an unexpected error body', () => {
    expect(getErrorMessage(axiosError(500, '<html>oops</html>'))).toBe('Something went wrong. Please try again.')
  })

  it('falls back to a generic message for errors that are not from the API', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('Something went wrong. Please try again.')
  })
})
