'use client'

import { useState } from 'react'
import { Field, Notice } from '@/components/forms/Field'
import { languages } from '@/content/i18n/types'
import { useApi } from '@/hooks/useApi'
import { useLeave } from '@/hooks/useLeave'
import { ApiError, callApi } from '@/lib/api/client'
import type { StaffAppointment, StaffDoctor } from '@/lib/api/types'
import { formatDate, formatTime } from '@/lib/time'
import { clearError, type FieldErrors } from '@/lib/validate'
import { AppointmentSlip } from './AppointmentSlip'
import { explainStaffError } from './explain'
import { checkDetails, detailsBody, noDetails, PatientFields } from './PatientFields'
import { StaffTimePicker, type Moment } from './StaffTimePicker'

const sources = [{ id: 'phone', label: 'On the phone' }, { id: 'walk_in', label: 'At the desk' }] as const
const visits = [{ id: 'new', label: 'First visit' }, { id: 'follow_up', label: 'Follow-up' }] as const
const UNCLEAR = new Set(['NETWORK', 'INTERNAL'])

/** Starts afresh for the next patient, and after a finished booking has been left behind. */
export function NewAppointment() {
  const [round, setRound] = useState(0)
  return <Form key={round} onNext={() => setRound((n) => n + 1)} />
}

function Form({ onNext }: { onNext: () => void }) {
  const { data: doctors, error } = useApi<StaffDoctor[]>('staff/doctors', { staff: true })
  const [doctorSlug, setDoctorSlug] = useState('')
  const [source, setSource] = useState<'phone' | 'walk_in'>('phone')
  const [visitType, setVisitType] = useState<'new' | 'follow_up'>('new')
  const [language, setLanguage] = useState('en')
  const [moment, setMoment] = useState<Moment | null>(null)
  // One id per chosen time: pressing the button again after a lost answer never books twice.
  const [requestId, setRequestId] = useState('')
  const [details, setDetails] = useState(noDetails)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  /** The answer got lost: until we know, only the very same request may be sent again. */
  const [unsure, setUnsure] = useState(false)
  const [round, setRound] = useState(0)
  const [booked, setBooked] = useState<StaffAppointment | null>(null)

  useLeave(() => {
    if (booked) onNext()
  })

  const pick = (next: Moment | null) => {
    setMoment(next)
    setRequestId(crypto.randomUUID())
    setProblem(null)
  }
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const found = checkDetails(details)
    setErrors(found)
    setProblem(moment ? null : 'Choose a doctor and a time first.')
    if (Object.keys(found).length > 0) requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
    if (!moment || Object.keys(found).length > 0) return
    setBusy(true)
    const filled = Object.fromEntries(Object.entries(detailsBody(details)).filter(([, value]) => value !== null))
    try {
      const { data } = await callApi<StaffAppointment>('staff/appointments', { method: 'POST', staff: true, body: { ...filled, ...moment, requestId, doctorSlug, source, visitType, language } })
      setBooked(data)
    } catch (caught) {
      const failure = caught instanceof ApiError ? caught : new ApiError('other', '')
      setUnsure(UNCLEAR.has(failure.code))
      setErrors(failure.fields)
      setProblem(UNCLEAR.has(failure.code) ? 'The answer got lost. Press the button to check. The patient will not be booked twice.' : explainStaffError(failure))
      if (failure.code.startsWith('SLOT_')) {
        setMoment(null)
        setRound(round + 1)
      }
    }
    setBusy(false)
  }

  if (error) return <Notice>{explainStaffError(error)}</Notice>
  if (booked) return <AppointmentSlip appointment={booked} onNext={onNext} />

  return (
    <form onSubmit={save} noValidate className="grid gap-6">
      <h1 className="t-2">New appointment</h1>
      <fieldset disabled={busy || unsure} className="grid min-w-0 gap-6 disabled:opacity-60">
        <section className="grid min-w-0 gap-6 rounded-md bg-ground p-6" aria-label="Doctor and time">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Doctor">
              {(props) => (
                <select {...props} value={doctorSlug} onChange={(event) => { setDoctorSlug(event.target.value); pick(null) }}>
                  <option value="">{doctors ? 'Choose a doctor' : 'Loading doctors'}</option>
                  {doctors?.filter((doctor) => doctor.active).map((doctor) => <option key={doctor.slug} value={doctor.slug}>{doctor.name}, {doctor.title}</option>)}
                </select>
              )}
            </Field>
            <Choice label="The patient is" name="source" options={sources} value={source} onChange={setSource} />
          </div>
          {doctorSlug && <StaffTimePicker key={`${doctorSlug}#${round}`} doctorSlug={doctorSlug} value={moment} onPick={pick} />}
        </section>
        <section className="grid gap-4 rounded-md bg-ground p-6 sm:grid-cols-2" aria-label="Patient">
          <PatientFields details={details} errors={errors} onChange={(name, value) => { setDetails({ ...details, [name]: value }); setErrors(clearError(errors, name)) }} />
          <Choice label="Visit" name="visit" options={visits} value={visitType} onChange={setVisitType} />
          <Field label="Speaks">
            {(props) => <select {...props} value={language} onChange={(event) => setLanguage(event.target.value)}>{languages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>}
          </Field>
        </section>
      </fieldset>
      {problem && <Notice>{problem}</Notice>}
      <button type="submit" disabled={busy} className="btn btn-amber justify-self-start text-xl">
        {busy ? 'Saving' : unsure ? 'Check again' : moment ? `Book ${formatDate(moment.date, { weekday: 'short', day: 'numeric', month: 'short' })}, ${formatTime(moment.time)}` : 'Book appointment'}
      </button>
    </form>
  )
}

type ChoiceProps<T extends string> = { label: string; name: string; options: readonly { id: T; label: string }[]; value: T; onChange: (value: T) => void }

function Choice<T extends string>({ label, name, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => (
          <label key={option.id} className="flex min-h-13 cursor-pointer items-center gap-3 rounded-md border border-line px-4 has-checked:border-ink has-checked:font-semibold">
            <input type="radio" name={name} checked={value === option.id} onChange={() => onChange(option.id)} className="size-5 accent-[#2b2a29] dark:accent-amber" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
