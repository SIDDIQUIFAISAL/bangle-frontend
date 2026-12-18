/**
 * The one place the admin panel talks to the API.
 * In development /api is proxied to the API server (see vite.config.ts);
 * in production set VITE_API_URL to the API's address.
 */
const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api`

/** Full address of an API path, for plain links such as file downloads. */
export const apiUrl = (path: string) => `${BASE_URL}${path}`

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields?: Record<string, string>

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

export async function api<T>(path: string, options: { method?: Method; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  const { method = 'GET', body, signal } = options
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,
      credentials: 'include', // send the httpOnly login cookie
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'NETWORK', "Can't reach the server. Check your connection and try again.")
  }

  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = data?.error
    throw new ApiError(res.status, err?.code ?? 'UNKNOWN', err?.message ?? 'Something went wrong. Please try again.', err?.fields)
  }
  return data as T
}

export const isUnauthorized = (error: unknown) => error instanceof ApiError && error.status === 401
