import { describe, expect, it } from 'vitest'
import { patientMessage, whatsappLink } from '@/lib/message'
import type { StaffAppointment } from '@/lib/api/types'

const row = {
  reference: 'KK-7F3Q9M', date: '2027-01-04', time: '18:30', patientName: 'Asha Patil', phone: '9876543210', language: 'en', needsCall: false,
  doctor: { slug: 'yasin-kazi', name: 'Dr. Yasin Kazi', title: 'Physician' },
} as StaffAppointment

describe('message to the patient', () => {
  it('names doctor, day, time and reference, never the reason or speciality', () => {
    const text = patientMessage({ ...row, reason: 'chest pain' }, 'https://kazihospital.com')
    for (const part of ['Dr. Yasin Kazi', 'Monday', '4 January', '6:30 PM', 'KK-7F3Q9M', 'https://kazihospital.com/manage']) expect(text).toContain(part)
    expect(text).not.toContain('chest pain')
    expect(text).not.toContain('Physician')
  })
  it('never turns a name into a link', () => {
    const text = patientMessage({ ...row, patientName: 'Pay at evil.com/bill Mohd.Asif' }, 'https://x.in')
    expect(text).toContain('Pay at evil. com/bill Mohd. Asif')
  })
  it('uses the language of the booking and falls back to English', () => {
    expect(patientMessage({ ...row, language: 'hi' }, 'https://x.in')).toMatch(/अपॉइंटमेंट/)
    expect(patientMessage({ ...row, language: 'ur' }, 'https://x.in')).toMatch(/اپائنٹمنٹ/)
    expect(patientMessage({ ...row, language: 'xx' }, 'https://x.in')).toContain('appointment')
  })
  it('asks for a call when the doctor is not available any more', () => {
    const text = patientMessage({ ...row, needsCall: true }, 'https://x.in')
    expect(text).toContain('not available')
    expect(text).toContain('02522 236246')
  })
  it('opens a chat with the right number', () => {
    expect(whatsappLink('9876543210', 'a & b')).toBe('https://wa.me/919876543210?text=a%20%26%20b')
  })
})
