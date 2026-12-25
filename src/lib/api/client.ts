import type { Envelope, FieldCode, Meta } from './types'

const TIMEOUT_MS = 20_000 // a sleeping free-tier database can take several seconds to wake

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly fields: Record<string, FieldCode> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; staff?: boolean }

/** Calls our own origin; the route handler at /api forwards to the backend. */
export async function callApi<T>(path: string, options: Options = {}): Promise<{ data: T; meta?: Meta }> {
  const { method = 'GET', body, staff = false } = options
  let response: Response
  try {
    response = await fetch(`/api/${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(staff ? { 'x-requested-with': 'kk-staff' } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    })
  } catch {
    throw new ApiError('NETWORK', 'We could not reach the booking system.')
  }

  const envelope = (await response.json().catch(() => null)) as Envelope<T> | null
  if (!envelope) throw new ApiError('NETWORK', 'We could not reach the booking system.')
  if (!envelope.success) {
    throw new ApiError(envelope.error.code, envelope.error.message, envelope.error.fields)
  }
  return { data: envelope.data, meta: envelope.meta }
}
