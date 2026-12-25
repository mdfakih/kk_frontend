'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Consent, Field, Notice, Trap } from '@/components/forms/Field'
import type { BookingCopy } from '@/content/i18n/booking'
import type { Gender } from '@/content/i18n/types'
import type { FieldCode } from '@/lib/api/types'
import { clearError, validateAll, type FieldErrors } from '@/lib/validate'

export type Details = { patientName: string; phone: string; email: string; age: string; gender: string; reason: string; visitType: string; kk_hp: string }

export const emptyDetails: Details = { patientName: '', phone: '', email: '', age: '', gender: '', reason: '', visitType: 'new', kk_hp: '' }

const rules = {
  patientName: { required: true, max: 80 },
  phone: { required: true, kind: 'phone' },
  email: { kind: 'email', max: 120 },
  age: { kind: 'integer', from: 0, to: 120 },
  reason: { max: 500 },
} as const

type Props = {
  copy: BookingCopy
  details: Details
  onChange: (details: Details) => void
  onSubmit: () => void
  sending: boolean
  /** True while we do not know whether the booking went through: only the same request may be repeated. */
  unsure: boolean
  problem: string | null
  serverFields: Record<string, FieldCode>
}

export function DetailsStep({ copy, details, onChange, onSubmit, sending, unsure, problem, serverFields }: Props) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [consent, setConsent] = useState(false)
  const [consentMissing, setConsentMissing] = useState(false)

  const set = (name: keyof Details) => (event: { target: { value: string } }) => {
    onChange({ ...details, [name]: event.target.value })
    setErrors((old) => clearError(old, name))
  }
  const message = (name: keyof Details) => {
    const code = errors[name] ?? serverFields[name]
    if (!code) return undefined
    return name === 'phone' && code !== 'required' ? copy.errors.phone : copy.errors[code]
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validateAll(details, rules)
    setErrors(found)
    setConsentMissing(!consent)
    const form = event.currentTarget
    if (Object.keys(found).length > 0 || !consent) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    onSubmit()
  }

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={sending || unsure} className="grid min-w-0 gap-5 disabled:opacity-60 sm:grid-cols-2">
        <Field label={copy.name} error={message('patientName')} className="sm:col-span-2">
          {(props) => <input {...props} value={details.patientName} onChange={set('patientName')} autoComplete="name" />}
        </Field>
        <Field label={copy.phone} hint={copy.phoneHint} error={message('phone')} className="sm:col-span-2">
          {(props) => <input {...props} type="tel" inputMode="tel" dir="ltr" value={details.phone} onChange={set('phone')} autoComplete="tel-national" />}
        </Field>
        <Field label={copy.age} optional={copy.optional} error={message('age')}>
          {(props) => <input {...props} inputMode="numeric" dir="ltr" value={details.age} onChange={set('age')} />}
        </Field>
        <Field label={copy.gender} optional={copy.optional} error={message('gender')}>
          {(props) => (
            <select {...props} value={details.gender} onChange={set('gender')}>
              <option value="" />
              {(Object.keys(copy.genders) as Gender[]).map((gender) => (
                <option key={gender} value={gender}>
                  {copy.genders[gender]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 font-semibold">{copy.visit}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(['new', 'follow_up'] as const).map((type) => (
              <label key={type} className="flex min-h-13 cursor-pointer items-center gap-3 rounded-md border border-line px-4 has-checked:border-ink has-checked:font-semibold">
                <input type="radio" name="visitType" value={type} checked={details.visitType === type} onChange={set('visitType')} className="size-5 accent-[#2b2a29] dark:accent-amber" />
                {copy.visits[type]}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label={copy.reason} optional={copy.optional} hint={copy.reasonHint} error={message('reason')} className="sm:col-span-2">
          {(props) => <textarea {...props} rows={3} maxLength={500} value={details.reason} onChange={set('reason')} />}
        </Field>
        <Field label={copy.email} optional={copy.optional} error={message('email')} className="sm:col-span-2">
          {(props) => <input {...props} type="email" dir="ltr" value={details.email} onChange={set('email')} autoComplete="email" />}
        </Field>
        <Trap value={details.kk_hp} onChange={(kk_hp) => onChange({ ...details, kk_hp })} />
        <div className="sm:col-span-2">
          <Consent checked={consent} onChange={setConsent} error={consentMissing && !consent ? copy.errors.consent : undefined}>
            {copy.consent}{' '}
            <Link href="/privacy" target="_blank" className="link">
              Privacy
            </Link>
          </Consent>
        </div>
      </fieldset>
      <div className="mt-5 grid gap-4">
        {problem && <Notice>{problem}</Notice>}
        <button type="submit" disabled={sending} className="btn btn-amber w-full text-xl sm:w-auto sm:justify-self-start sm:px-10">
          {sending ? copy.sending : copy.submit}
        </button>
      </div>
    </form>
  )
}
