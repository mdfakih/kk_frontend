import type { Appointment } from './api/types'
import { site } from './site'

const SLOT_MINUTES = 15

const stamp = (at: Date) => at.toISOString().replace(/[-:]|\.\d{3}/g, '')
const escapeText = (text: string) => text.replace(/[\\;,]/g, (char) => `\\${char}`)

/** iCalendar file for one appointment. Times are converted from IST to UTC. */
export function appointmentToIcs(appointment: Pick<Appointment, 'reference' | 'date' | 'time' | 'doctor'>, now = new Date()): string {
  const start = new Date(`${appointment.date}T${appointment.time}:00+05:30`)
  const end = new Date(start.getTime() + SLOT_MINUTES * 60_000)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kazi Hospital//Appointments//EN',
    'BEGIN:VEVENT',
    `UID:${appointment.reference}@kazihospital.com`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(`${appointment.doctor.name}, ${site.shortName}`)}`,
    `LOCATION:${escapeText(`${site.name}, ${site.address.join(', ')}`)}`,
    `DESCRIPTION:${escapeText(`Reference ${appointment.reference}. Phone ${site.phone.label}.`)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Appointment in two hours',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
