import { AxiosError, AxiosHeaders } from 'axios'

/** An Axios error carrying the backend's {error:{code,message}} body. */
export function apiError(status: number, code: string, message: string): AxiosError {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, undefined, {
    status,
    statusText: '',
    headers: {},
    config,
    data: { error: { code, message } },
  })
}
