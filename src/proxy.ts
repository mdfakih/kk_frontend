import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'
import { wakeBackend } from '@/lib/api/waiting'
import { PREVIEW_COOKIE, previewToken } from '@/lib/preview'

/**
 * Optional lock for the showcase deployment. With PREVIEW_PASSCODE set, nobody can open the site
 * (or send a booking) without the code, so patients cannot mistake the preview for the real thing.
 */
export async function proxy(request: NextRequest, event: NextFetchEvent): Promise<NextResponse> {
  const passcode = process.env.PREVIEW_PASSCODE
  if (!passcode) return NextResponse.next()

  const { pathname } = request.nextUrl
  if (pathname === '/preview') event.waitUntil(wakeBackend()) // it starts while the visitor types the code
  if (pathname === '/preview' || pathname === '/preview/enter') return NextResponse.next()
  if (request.cookies.get(PREVIEW_COOKIE)?.value === (await previewToken(passcode))) return NextResponse.next()

  if (pathname.startsWith('/api/')) {
    return NextResponse.json(
      { success: false, data: null, error: { code: 'FORBIDDEN', message: 'This preview is locked.' } },
      { status: 403 },
    )
  }
  return NextResponse.redirect(new URL('/preview', request.url))
}

export const config = { matcher: ['/((?!_next/|brand/|people/|icon|favicon|opengraph-image|robots.txt).*)'] }
