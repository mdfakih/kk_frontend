import { describe, expect, it } from 'vitest'
import type { Session } from '@/lib/api/types'
import { addDays, formatDate, formatTime, groupSessions, hospitalNow, relativeDay, toMinutes, weekdayOf } from '@/lib/time'

describe('hospitalNow', () => {
  it('is already the next day in Bhiwandi late in the UTC evening', () => {
    expect(hospitalNow(new Date('2026-12-25T18:30:00Z'))).toEqual({ date: '2026-12-26', weekday: 6, minutes: 0 })
  })
  it('counts Sunday as day 7', () => {
    expect(hospitalNow(new Date('2026-12-27T06:00:00Z')).weekday).toBe(7)
  })
})

describe('formatting', () => {
  it.each([['00:00', '12:00 AM'], ['11:30', '11:30 AM'], ['12:00', '12:00 PM'], ['18:30', '6:30 PM']])('%s reads as %s', (time, text) => {
    expect(formatTime(time)).toBe(text)
  })
  it('converts to minutes', () => expect(toMinutes('18:30')).toBe(1110))
  it('steps over month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
  })
  it('names days relative to today', () => {
    expect(relativeDay('2026-12-26', '2026-12-26')).toBe('today')
    expect(relativeDay('2026-12-27', '2026-12-26')).toBe('tomorrow')
    expect(relativeDay('2026-12-31', '2026-12-26')).toContain('31 December')
  })
  it('keeps the calendar date whatever the device time zone', () => {
    expect(formatDate('2027-01-01', { day: 'numeric', month: 'short' })).toBe('1 Jan')
    expect(weekdayOf('2027-01-01')).toBe(5)
  })
})

describe('groupSessions', () => {
  const on = (weekday: number, start: string, end: string) => ({ weekday, start, end }) as Session
  it('joins a run of equal days', () => {
    const week = [1, 2, 3, 4, 5, 6].flatMap((day) => [on(day, '18:30', '22:00'), on(day, '11:30', '14:00')])
    expect(groupSessions(week)).toEqual([{ days: 'Mon to Sat', times: ['11:30 AM to 2:00 PM', '6:30 PM to 10:00 PM'] }])
  })
  it('lists days that are not in a row', () => {
    expect(groupSessions([on(2, '11:00', '12:00'), on(4, '11:00', '12:00'), on(6, '11:00', '12:00')])[0].days).toBe('Tue, Thu, Sat')
  })
  it('separates days with different hours', () => {
    expect(groupSessions([on(1, '09:00', '10:00'), on(2, '11:00', '12:00')])).toHaveLength(2)
  })
  it('is empty for an on-call doctor', () => expect(groupSessions([])).toEqual([]))
})
