/** Which backend endpoints the browser may reach through /api. Anything else is a 404. */
const SLUG = '[a-z0-9-]{1,80}'
const ID = '[A-Za-z0-9-]{1,64}'

const routes: ReadonlyArray<readonly [method: string, pattern: RegExp]> = [
  ['GET', new RegExp(`^doctors/${SLUG}/availability$`)],
  ['GET', /^availability\/next$/],
  ['GET', /^feedback$/],
  ['POST', /^(appointments|enquiries|applications|feedback)$/],
  ['POST', /^appointments\/(lookup|cancel|reschedule)$/],
  ['GET', /^staff\/(me|summary|appointments|doctors|inbox|posters|accounts)$/],
  ['POST', /^staff\/(login|logout|password|appointments|accounts)$/],
  ['PATCH', new RegExp(`^staff/appointments/${ID}$`)],
  ['PATCH', new RegExp(`^staff/appointments/${ID}/details$`)],
  ['POST', new RegExp(`^staff/appointments/${ID}/move$`)],
  ['PATCH', new RegExp(`^staff/accounts/${ID}$`)],
  ['GET', new RegExp(`^staff/doctors/${SLUG}/availability$`)],
  ['PATCH', new RegExp(`^staff/doctors/${SLUG}$`)],
  ['PUT', new RegExp(`^staff/doctors/${SLUG}/sessions$`)],
  ['GET', new RegExp(`^staff/doctors/${SLUG}/leave$`)],
  ['POST', new RegExp(`^staff/doctors/${SLUG}/leave$`)],
  ['DELETE', new RegExp(`^staff/leave/${ID}$`)],
  ['PATCH', new RegExp(`^staff/inbox/(enquiry|application|feedback)/${ID}$`)],
]

export function isAllowed(method: string, path: string): boolean {
  return routes.some(([m, pattern]) => m === method && pattern.test(path))
}

/** Staff writes that change what public doctor pages show. */
export function changesDirectory(method: string, path: string): boolean {
  return method !== 'GET' && path.startsWith('staff/doctors/')
}

/**
 * True for a write that another website sent through a visitor's browser. Plain HTML forms cannot
 * send JSON, and modern browsers say when a request crosses sites.
 */
export function isForeignWrite(method: string, headers: Headers): boolean {
  if (method === 'GET') return false
  if (headers.get('sec-fetch-site') === 'cross-site') return true
  const type = headers.get('content-type')
  return type !== null && !type.toLowerCase().startsWith('application/json')
}

/** Seconds the hosting network may reuse an answer that is the same for everybody. Browsers never do. */
export function sharedSeconds(method: string, path: string): number {
  if (method !== 'GET') return 0
  if (path === 'availability/next') return 15
  return path === 'feedback' ? 60 : 0
}
