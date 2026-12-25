import { Field } from '@/components/forms/Field'
import { bookingCopy } from '@/content/i18n/booking'
import type { Gender } from '@/content/i18n/types'
import type { StaffAppointment } from '@/lib/api/types'
import { normalisePhone, validateAll, type FieldErrors } from '@/lib/validate'

const copy = bookingCopy.en

export type PatientDetails = { patientName: string; phone: string; email: string; age: string; gender: string; reason: string; note: string }
export const noDetails: PatientDetails = { patientName: '', phone: '', email: '', age: '', gender: '', reason: '', note: '' }

const rules = {
  patientName: { required: true, max: 80 },
  phone: { required: true, kind: 'phone' },
  email: { kind: 'email', max: 120 },
  age: { kind: 'integer', from: 0, to: 120 },
  reason: { max: 500 },
  note: { max: 120 },
} as const

export const checkDetails = (details: PatientDetails): FieldErrors => validateAll(details, rules)

export function detailsOf(row: StaffAppointment): PatientDetails {
  return { patientName: row.patientName, phone: row.phone, email: row.email ?? '', age: row.age === null ? '' : String(row.age), gender: row.gender ?? '', reason: row.reason ?? '', note: row.note ?? '' }
}

/** For the server: emptied optional fields become null, the age a number, the phone ten digits. */
export function detailsBody(details: PatientDetails): Record<string, string | number | null> {
  const text = (value: string) => value.trim() || null
  return {
    patientName: details.patientName.trim(),
    phone: normalisePhone(details.phone) ?? details.phone,
    email: text(details.email),
    age: details.age.trim() ? Number(details.age) : null,
    gender: text(details.gender),
    reason: text(details.reason),
    note: text(details.note),
  }
}

type Props = { details: PatientDetails; errors: FieldErrors; onChange: (name: keyof PatientDetails, value: string) => void }

export function PatientFields({ details, errors, onChange }: Props) {
  const set = (name: keyof PatientDetails) => (event: { target: { value: string } }) => onChange(name, event.target.value)
  const message = (name: keyof PatientDetails) => {
    const code = errors[name]
    if (!code) return undefined
    return name === 'phone' && code !== 'required' ? copy.errors.phone : copy.errors[code]
  }
  return (
    <>
      <Field label="Patient’s name" error={message('patientName')}>{(props) => <input {...props} value={details.patientName} onChange={set('patientName')} autoComplete="off" />}</Field>
      <Field label="Mobile number" error={message('phone')}>{(props) => <input {...props} type="tel" inputMode="tel" value={details.phone} onChange={set('phone')} autoComplete="off" />}</Field>
      <Field label="Age" optional="optional" error={message('age')}>{(props) => <input {...props} inputMode="numeric" value={details.age} onChange={set('age')} autoComplete="off" />}</Field>
      <Field label="Gender" optional="optional" error={message('gender')}>
        {(props) => (
          <select {...props} value={details.gender} onChange={set('gender')}>
            <option value="" />
            {(Object.keys(copy.genders) as Gender[]).map((gender) => <option key={gender} value={gender}>{copy.genders[gender]}</option>)}
          </select>
        )}
      </Field>
      <Field label="Reason for the visit" optional="optional" error={message('reason')}>{(props) => <input {...props} value={details.reason} onChange={set('reason')} autoComplete="off" />}</Field>
      <Field label="Email" optional="optional" error={message('email')}>{(props) => <input {...props} type="email" value={details.email} onChange={set('email')} autoComplete="off" />}</Field>
      <Field label="Note for staff" optional="patients never see it" error={message('note')} className="sm:col-span-2">{(props) => <input {...props} value={details.note} onChange={set('note')} autoComplete="off" />}</Field>
    </>
  )
}
