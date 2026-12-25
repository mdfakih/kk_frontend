import type { Lang } from '@/content/i18n/types'

export type PosterTarget = 'book' | 'doctor' | 'speciality' | 'symptoms' | 'manage' | 'feedback'
export type AddressCheck =
  | { origin: string; problem: null | 'local' | 'insecure' }
  | { origin: null; problem: 'invalid' }

const MAX_PLACE = 40
const NO_PLACE = 'poster'
const LOCAL_HOST = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)/

/** "Main gate" → "main-gate". The server accepts a-z, 0-9 and dashes, up to 40 characters. */
export function placeCode(label: string): string {
  const code = label
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_PLACE)
    .replace(/^-+|-+$/g, '')
  return code || NO_PLACE
}

/** Posters hang for years, so the printed address is checked before anything is drawn. */
export function checkAddress(input: string): AddressCheck {
  const text = input.trim()
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) && !/^[^/]+:\d+/.test(text) ? text : `https://${text}`)
    const isLocal = LOCAL_HOST.test(url.host)
    if (!/^https?:$/.test(url.protocol) || (!isLocal && !url.hostname.includes('.'))) return { origin: null, problem: 'invalid' }
    return { origin: url.origin, problem: isLocal ? 'local' : url.protocol === 'http:' ? 'insecure' : null }
  } catch {
    return { origin: null, problem: 'invalid' }
  }
}

type LinkParts = { origin: string; target: PosterTarget; choice: string; lang: Lang; place: string }

/** The address inside the code. Only the booking page knows languages and places. */
export function posterLink({ origin, target, choice, lang, place }: LinkParts): string {
  if (target === 'symptoms' || target === 'manage' || target === 'feedback') return `${origin}/${target}`
  const query = new URLSearchParams({ ...(target === 'book' ? {} : { [target]: choice }), lang, at: place })
  return `${origin}/book?${query}`
}
