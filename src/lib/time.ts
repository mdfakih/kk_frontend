import type { Session, Weekday } from './api/types'

/** All hospital times are India Standard Time, whatever the visitor's device says. */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

export const WEEKDAYS: readonly { id: Weekday; short: string; long: string }[] = [
  { id: 1, short: 'Mon', long: 'Monday' },
  { id: 2, short: 'Tue', long: 'Tuesday' },
  { id: 3, short: 'Wed', long: 'Wednesday' },
  { id: 4, short: 'Thu', long: 'Thursday' },
  { id: 5, short: 'Fri', long: 'Friday' },
  { id: 6, short: 'Sat', long: 'Saturday' },
  { id: 7, short: 'Sun', long: 'Sunday' },
]

/** Every quarter hour of a day: "00:00" … "23:45" */
export const QUARTERS: readonly string[] = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`)

export type HospitalNow = { date: string; weekday: Weekday; minutes: number }

export function hospitalNow(at: Date = new Date()): HospitalNow {
  const ist = new Date(at.getTime() + IST_OFFSET_MS)
  return {
    date: ist.toISOString().slice(0, 10),
    weekday: (ist.getUTCDay() || 7) as Weekday,
    minutes: ist.getUTCHours() * 60 + ist.getUTCMinutes(),
  }
}

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** "18:30" → "6:30 PM" */
export function formatTime(time: string | number): string {
  const total = typeof time === 'number' ? time : toMinutes(time)
  const hours = Math.floor(total / 60) % 24
  const minutes = String(total % 60).padStart(2, '0')
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

export function weekdayOf(date: string): Weekday {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() || 7) as Weekday
}

export function formatDate(
  date: string,
  options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' },
  locale = 'en-IN',
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}

/** "today", "tomorrow" or "Thursday 14 January" */
export function relativeDay(date: string, today: string): string {
  if (date === today) return 'today'
  if (date === addDays(today, 1)) return 'tomorrow'
  return formatDate(date)
}

export type GroupedHours = { days: string; times: string[] }

/** Collapses sessions into lines such as { days: "Mon to Sat", times: ["11:30 AM to 2:00 PM"] }. */
export function groupSessions(sessions: readonly Session[]): GroupedHours[] {
  const byTimes = new Map<string, Weekday[]>()
  for (const { id } of WEEKDAYS) {
    const times = sessions
      .filter((s) => s.weekday === id)
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((s) => `${formatTime(s.start)} to ${formatTime(s.end)}`)
    if (times.length === 0) continue
    const key = times.join('|')
    byTimes.set(key, [...(byTimes.get(key) ?? []), id])
  }
  return [...byTimes].map(([key, days]) => ({ days: describeDays(days), times: key.split('|') }))
}

function describeDays(days: readonly Weekday[]): string {
  const name = (id: Weekday) => WEEKDAYS[id - 1].short
  const consecutive = days.every((day, i) => i === 0 || day === days[i - 1] + 1)
  if (consecutive && days.length > 2) return `${name(days[0])} to ${name(days[days.length - 1])}`
  return days.map(name).join(', ')
}
