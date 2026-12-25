'use client'

import { useState } from 'react'
import { Field, Notice } from '@/components/forms/Field'
import { useApi } from '@/hooks/useApi'
import { ApiError, callApi } from '@/lib/api/client'
import type { StaffDoctor, StaffRole } from '@/lib/api/types'
import { makePassword } from '@/lib/password'
import { validateAll } from '@/lib/validate'
import { roleNames } from './access'
import { explainStaffError } from './explain'

const empty = { name: '', email: '', role: 'desk' as StaffRole, doctorSlug: '' }
const roleHelp: Record<StaffRole, string> = {
  desk: 'Books, moves and cancels appointments, answers messages, prints posters.',
  doctor: 'Sees only their own patients, marks them as seen and enters their own leave.',
  admin: 'Everything the front desk can do, and manages accounts.',
}

type Props = { onCreated: (account: { email: string; password: string }) => void; onUnclear: () => void }

export function AccountForm({ onCreated, onUnclear }: Props) {
  const { data: doctors } = useApi<StaffDoctor[]>('staff/doctors', { staff: true })
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const create = async (event: React.FormEvent) => {
    event.preventDefault()
    setProblem(null)
    const faults = validateAll({ name: form.name, email: form.email }, { name: { required: true, max: 80 }, email: { required: true, kind: 'email', max: 120 } })
    if (Object.keys(faults).length > 0) return setProblem('Enter a name and a correct email address.')
    if (form.role === 'doctor' && !form.doctorSlug) return setProblem('Choose which doctor this account belongs to.')
    setBusy(true)
    const password = makePassword()
    const { doctorSlug, ...person } = form
    try {
      await callApi('staff/accounts', { method: 'POST', staff: true, body: { ...person, name: person.name.trim(), email: person.email.trim(), password, ...(form.role === 'doctor' ? { doctorSlug } : {}) } })
      onCreated({ email: person.email.trim(), password })
      setForm(empty)
    } catch (error) {
      const isUnclear = error instanceof ApiError && error.code === 'NETWORK'
      setProblem(isUnclear ? 'No answer from the server. If the account is in the list now, press “New password” there to get one.' : explainStaffError(error))
      onUnclear()
    }
    setBusy(false)
  }

  const pickDoctor = (slug: string) => {
    const doctor = doctors?.find((item) => item.slug === slug)
    setForm({ ...form, doctorSlug: slug, name: form.name || (doctor?.name ?? '') })
  }

  return (
    <form onSubmit={create} noValidate className="grid gap-4 rounded-md bg-ground p-6">
      <h2 className="t-3">Add an account</h2>
      <Field label="Role" hint={roleHelp[form.role]}>
        {(props) => (
          <select {...props} value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as StaffRole })}>
            {(['desk', 'doctor', 'admin'] as const).map((role) => <option key={role} value={role}>{roleNames[role]}</option>)}
          </select>
        )}
      </Field>
      {form.role === 'doctor' && (
        <Field label="Which doctor">
          {(props) => (
            <select {...props} value={form.doctorSlug} onChange={(event) => pickDoctor(event.target.value)}>
              <option value="" />
              {doctors?.map((doctor) => <option key={doctor.slug} value={doctor.slug}>{doctor.name}</option>)}
            </select>
          )}
        </Field>
      )}
      <Field label="Name">{(props) => <input {...props} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="off" />}</Field>
      <Field label="Email">{(props) => <input {...props} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="off" />}</Field>
      {problem && <Notice>{problem}</Notice>}
      <button type="submit" disabled={busy} className="btn btn-amber justify-self-start">{busy ? 'Adding' : 'Add account'}</button>
      <p className="text-soft">We make a safe password and show it once, for you to pass on.</p>
    </form>
  )
}
