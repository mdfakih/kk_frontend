import { describe, expect, it } from 'vitest'
import { changesDirectory, isAllowed, isForeignWrite, sharedSeconds } from '@/lib/api/gateway'
import { appointmentToIcs } from '@/lib/calendar'
import { previewToken } from '@/lib/preview'

describe('api gateway', () => {
  it.each([['GET', 'availability/next'], ['GET', 'doctors/yasin-kazi/availability'], ['POST', 'appointments'], ['POST', 'appointments/cancel'], ['PUT', 'staff/doctors/yasin-kazi/sessions'], ['DELETE', 'staff/leave/3f2a'], ['POST', 'staff/appointments'], ['POST', 'staff/appointments/3f2a/move'], ['PATCH', 'staff/appointments/3f2a/details'], ['GET', 'staff/doctors/yasin-kazi/availability'], ['GET', 'staff/posters'], ['POST', 'staff/accounts'], ['PATCH', 'staff/accounts/3f2a'], ['POST', 'staff/password']])('lets %s %s through', (method, path) => {
    expect(isAllowed(method, path)).toBe(true)
  })
  it.each([['GET', 'health/db'], ['GET', 'appointments'], ['DELETE', 'appointments/1'], ['GET', 'doctors/../staff/me/availability'], ['POST', 'appointments/lookup/x'], ['GET', 'staff/users'], ['PATCH', 'staff/inbox/other/1'], ['DELETE', 'staff/accounts/3f2a'], ['GET', 'staff/password'], ['POST', 'staff/appointments/3f2a/details']])('blocks %s %s', (method, path) => {
    expect(isAllowed(method, path)).toBe(false)
  })
  it('knows which staff writes change public pages', () => {
    expect(changesDirectory('PUT', 'staff/doctors/yasin-kazi/sessions')).toBe(true)
    expect(changesDirectory('GET', 'staff/doctors')).toBe(false)
    expect(changesDirectory('PATCH', 'staff/appointments/1')).toBe(false)
  })
  it('refuses writes that another website sends through the visitor', () => {
    expect(isForeignWrite('POST', new Headers({ 'content-type': 'text/plain' }))).toBe(true)
    expect(isForeignWrite('POST', new Headers({ 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' }))).toBe(true)
    expect(isForeignWrite('POST', new Headers({ 'content-type': 'application/json; charset=utf-8', 'sec-fetch-site': 'same-origin' }))).toBe(false)
    expect(isForeignWrite('DELETE', new Headers())).toBe(false)
    expect(isForeignWrite('GET', new Headers({ 'sec-fetch-site': 'cross-site' }))).toBe(false)
  })
  it('shares only public answers that are the same for everybody', () => {
    expect(sharedSeconds('GET', 'availability/next')).toBeGreaterThan(0)
    for (const path of ['staff/me', 'staff/inbox', 'doctors/yasin-kazi/availability']) expect(sharedSeconds('GET', path)).toBe(0)
    expect(sharedSeconds('POST', 'feedback')).toBe(0)
  })
})

it('writes calendar times in UTC', () => {
  const ics = appointmentToIcs({ reference: 'KK-7F3Q9M', date: '2027-01-02', time: '11:30', doctor: { slug: 'x', name: 'Dr. A', title: '' } }, new Date('2026-12-26T00:00:00Z'))
  expect(ics).toContain('DTSTART:20270102T060000Z')
  expect(ics).toContain('DTEND:20270102T061500Z')
  expect(ics).toContain('LOCATION:Khatoonbi Kazi Multispeciality Hospital\\, 151\\, Bhusar Mohalla')
})

it('never puts the passcode itself in the preview cookie', async () => {
  const token = await previewToken('loom-2027')
  expect(token).toMatch(/^[0-9a-f]{64}$/)
  expect(token).not.toBe(await previewToken('loom-2028'))
})
