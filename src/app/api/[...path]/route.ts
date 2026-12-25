import { revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'
import { DIRECTORY_TAG } from '@/lib/api/directory'
import { changesDirectory, isAllowed, isForeignWrite, sharedSeconds } from '@/lib/api/gateway'
import { GATEWAY_WAIT_MS } from '@/lib/api/waiting'

const STAFF_COOKIE = 'kk_staff'
const MAX_BODY_BYTES = 32 * 1024

/** Seconds the host lets this run. Must stay above GATEWAY_WAIT_MS. */
export const maxDuration = 90

function failure(status: number, code: string, message: string) {
  return Response.json({ success: false, data: null, error: { code, message } }, { status })
}

const tooLarge = () => failure(413, 'VALIDATION', 'That is too much text.')

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return request.headers.get('x-real-ip') ?? forwarded ?? ''
}

async function forward(request: NextRequest, { params }: RouteContext<'/api/[...path]'>) {
  const path = (await params).path.join('/')
  const { method } = request
  if (!isAllowed(method, path)) return failure(404, 'NOT_FOUND', 'Not found.')
  if (isForeignWrite(method, request.headers)) return failure(403, 'FORBIDDEN', 'Please use our own website.')
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return tooLarge()

  const base = process.env.BACKEND_URL
  if (!base) return failure(503, 'NETWORK', 'The booking system is not connected.')

  const body = method === 'GET' || method === 'DELETE' ? undefined : await request.text()
  if (body && Buffer.byteLength(body) > MAX_BODY_BYTES) {
    return tooLarge()
  }

  const headers = new Headers({
    'x-proxy-secret': process.env.PROXY_SECRET ?? '',
    'x-client-ip': clientIp(request),
  })
  if (body !== undefined) headers.set('content-type', 'application/json')
  const requestedWith = request.headers.get('x-requested-with')
  if (requestedWith) headers.set('x-requested-with', requestedWith)
  const staffCookie = request.cookies.get(STAFF_COOKIE)
  if (staffCookie && path.startsWith('staff/')) {
    headers.set('cookie', `${STAFF_COOKIE}=${staffCookie.value}`)
  }

  try {
    const upstream = await fetch(`${base}/api/v1/${path}${request.nextUrl.search}`, {
      method,
      headers,
      body: body || undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(GATEWAY_WAIT_MS),
    })
    // The backend only speaks JSON. Anything else is the host's own page, shown while the backend starts.
    if (!upstream.headers.get('content-type')?.startsWith('application/json')) {
      console.error('Backend answered without JSON', { method, path, status: upstream.status })
      return failure(502, 'NETWORK', 'The booking system is not answering.')
    }
    if (upstream.ok && changesDirectory(method, path)) revalidateTag(DIRECTORY_TAG, { expire: 0 })

    const answer = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' })
    const shared = upstream.ok ? sharedSeconds(method, path) : 0
    if (shared > 0) answer.set('cdn-cache-control', `public, max-age=${shared}`)
    for (const cookie of upstream.headers.getSetCookie()) answer.append('set-cookie', cookie)
    return new Response(await upstream.text(), { status: upstream.status, headers: answer })
  } catch (error) {
    // The name only: a message can contain the address, and with it what staff searched for.
    console.error('Backend request failed', { method, path, reason: (error as Error).name })
    return failure(502, 'NETWORK', 'The booking system is not answering.')
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE }
