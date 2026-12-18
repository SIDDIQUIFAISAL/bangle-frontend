/**
 * The one place the store talks to the Maison Ora API. In development Vite
 * forwards /api to the API server; in production set VITE_API_URL to the
 * API's address (for example https://api.maisonora.in).
 */
const BASE_URL = import.meta.env.VITE_API_URL ?? ''

/** An API refusal, carrying the message to show and, for forms, one message per field. */
export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields ?? {}
  }
}

const OFFLINE_MESSAGE = "We couldn't reach the store. Check your connection and try again."

export async function apiFetch(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError(0, 'NETWORK', OFFLINE_MESSAGE)
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = data?.error
    throw new ApiError(
      response.status,
      error?.code ?? 'UNKNOWN',
      error?.message ?? (response.status >= 500 ? 'Something went wrong on our side. Please try again.' : OFFLINE_MESSAGE),
      error?.fields
    )
  }
  return data
}
