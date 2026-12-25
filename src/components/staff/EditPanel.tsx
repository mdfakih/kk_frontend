'use client'

import { useState } from 'react'
import { Notice } from '@/components/forms/Field'
import { ApiError, callApi } from '@/lib/api/client'
import type { StaffAppointment } from '@/lib/api/types'
import { clearError, type FieldErrors } from '@/lib/validate'
import { explainStaffError } from './explain'
import { checkDetails, detailsBody, detailsOf, PatientFields } from './PatientFields'

type Props = { row: StaffAppointment; onSaved: (message: string) => void; onFailed: () => void }

export function EditPanel({ row, onSaved, onFailed }: Props) {
  // As it was when the panel opened. The row itself refreshes while somebody types.
  const [before] = useState(() => detailsOf(row))
  const [details, setDetails] = useState(before)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    const found = checkDetails(details)
    setErrors(found)
    setProblem(null)
    if (Object.keys(found).length > 0) return
    // Only what was changed here, so a colleague's correction of another field survives.
    const old = detailsBody(before)
    const changed = Object.fromEntries(Object.entries(detailsBody(details)).filter(([name, value]) => value !== old[name]))
    if (Object.keys(changed).length === 0) return onSaved('Nothing was changed.')
    setBusy(true)
    try {
      await callApi(`staff/appointments/${row.id}/details`, { method: 'PATCH', staff: true, body: changed })
      onSaved('Details saved.')
    } catch (error) {
      if (error instanceof ApiError) setErrors(error.fields)
      setProblem(explainStaffError(error))
      setBusy(false)
      onFailed()
    }
  }

  return (
    <form onSubmit={save} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
      <PatientFields details={details} errors={errors} onChange={(name, value) => { setDetails({ ...details, [name]: value }); setErrors(clearError(errors, name)) }} />
      {problem && <div className="sm:col-span-2"><Notice>{problem}</Notice></div>}
      <button type="submit" disabled={busy} className="btn btn-amber justify-self-start">Save details</button>
    </form>
  )
}
