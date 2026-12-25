import type { NextRequest } from 'next/server'
import { PREVIEW_COOKIE, previewToken } from '@/lib/preview'

const THIRTY_DAYS = 60 * 60 * 24 * 30

export async function POST(request: NextRequest) {
  const passcode = process.env.PREVIEW_PASSCODE
  const entered = String((await request.formData()).get('passcode') ?? '')
  const matches = Boolean(passcode) && (await previewToken(entered)) === (await previewToken(passcode!))

  const headers = new Headers({ location: matches ? '/' : '/preview?wrong=1' })
  if (matches) {
    const secure = request.nextUrl.protocol === 'https:' ? '; Secure' : ''
    headers.set(
      'set-cookie',
      `${PREVIEW_COOKIE}=${await previewToken(passcode!)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${THIRTY_DAYS}${secure}`,
    )
  }
  return new Response(null, { status: 303, headers })
}
