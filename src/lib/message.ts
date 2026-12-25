import { messageTexts } from '@/content/i18n/message'
import { languages } from '@/content/i18n/types'
import type { StaffAppointment } from './api/types'
import { site } from './site'
import { formatDate, formatTime } from './time'

/** Patients type their own name. Without this, "evil.com" would arrive as a link from the hospital. */
const withoutLinks = (name: string) => name.replace(/\.(?=[\p{L}\p{N}])/gu, '. ')

/** What the desk sends to a patient, in the language the patient booked in. */
export function patientMessage(row: StaffAppointment, origin: string): string {
  const { id, locale } = languages.find((language) => language.id === row.language) ?? languages[0]
  const day = formatDate(row.date, { weekday: 'long', day: 'numeric', month: 'long' }, locale)
  const texts = messageTexts[id]
  return (row.needsCall ? texts.call : texts.booked)({
    patient: withoutLinks(row.patientName),
    doctor: row.doctor.name,
    when: `${day}, ${formatTime(row.time)}`,
    reference: row.reference,
    link: `${origin}/manage`,
    phone: site.phone.label,
  })
}

/** Opens WhatsApp with the text ready; a person still presses send. */
export const whatsappLink = (phone: string, text: string): string => `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`
