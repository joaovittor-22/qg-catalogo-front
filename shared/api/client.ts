import { ofetch } from 'ofetch'
import { normalizeApiError } from './errors'

const REQUEST_TIMEOUT_MS = 10_000

export interface ApiClientOptions {
  baseURL: string
  token?: string
}

export function createApiClient({ baseURL, token }: ApiClientOptions) {
  if (!baseURL) throw new Error('A URL base da API não foi configurada.')

  return ofetch.create({
    baseURL,
    timeout: REQUEST_TIMEOUT_MS,
    onRequest({ options }) {
      const headers = new Headers(options.headers)
      headers.set('Accept', 'application/json')
      if (token) headers.set('Authorization', `Bearer ${token}`)
      options.headers = headers
    },
    onResponseError({ response, error }) {
      throw normalizeApiError(error, response.status, response._data)
    },
  })
}
