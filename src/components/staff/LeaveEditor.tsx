'use client'

import { useState } from 'react'
import { Field, Notice } from '@/components/forms/Field'
import { useApi } from '@/hooks/useApi'
import { callApi } from '@/lib/api/client'
import type { Leave } from '@/lib/api/types'
import { formatDate, formatTime } from '@/lib/time'
import { withoutBlanks } from '@/lib/validate'
import { explainStaffError } from './explain'

const empty = { from: '', to: '', start: '', end: '', note: '' }

function describe({ from, to, start, end }: Leave): string {
  const day = (date: string) => formatDate(date, { weekday: 'short', day: 'numeric', month: 'short' })
  const days = from === to ? day(from) : `${day(from)} to ${day(to)}`
  return start && end ? `${days}, ${formatTime(start)} to ${formatTime(end)}` : days
}

export function LeaveEditor({ doctorSlug }: { doctorSlug: string }) {
  const { data: leave, reload } = useApi<Leave[]>(`staff/doctors/${doctorSlug}/leave`, { staff: true })
  const [form, setForm] = useState(empty)
  const [problem, setProblem] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (name: keyof typeof empty) => (event: { target: { value: string } }) => setForm({ ...form, [name]: event.target.value })

  const run = async (work: () => Promise<string | null>) => {
    setProblem(null)
    setResult(null)
    setBusy(true)
    try {
      setResult(await work())
    } catch (error) {
      setProblem(explainStaffError(error))
    } finally {
      reload()
      setBusy(false)
    }
  }
  const add = (event: React.FormEvent) => {
    event.preventDefault()
    if (Boolean(form.start) !== Boolean(form.end)) {
      setProblem('Enter both times, or leave both empty for the whole day.')
      return
    }
    void run(async () => {
      const { data } = await callApi<Leave & { affectedAppointments: number }>(`staff/doctors/${doctorSlug}/leave`, { method: 'POST', staff: true, body: withoutBlanks({ ...form, to: form.to || form.from }) })
      setForm(empty)
      return data.affectedAppointments > 0 ? `Saved. ${data.affectedAppointments} booked patients need a call. They are listed under Appointments.` : 'Saved. No booked patients are affected.'
    })
  }
  const remove = (id: string) =>
    run(async () => {
      await callApi(`staff/leave/${id}`, { method: 'DELETE', staff: true })
      return 'Leave removed.'
    })

  return (
    <section className="rounded-md bg-ground p-6" aria-labelledby="leave-title">
      <h2 id="leave-title" className="t-3">Leave</h2>
      <ul className="mt-4 border-t border-line">
        {leave?.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2.5">
            <span className="num">{describe(item)}{item.note && <span className="text-soft"> ({item.note})</span>}</span>
            <button type="button" disabled={busy} onClick={() => remove(item.id)} className="btn btn-line btn-sm">Remove</button>
          </li>
        ))}
        {leave?.length === 0 && <li className="border-b border-line py-3 text-soft">No leave planned.</li>}
      </ul>
      <form onSubmit={add} className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="First day">{(props) => <input {...props} type="date" required value={form.from} onChange={set('from')} />}</Field>
        <Field label="Last day" optional="same day if empty">{(props) => <input {...props} type="date" min={form.from} value={form.to} onChange={set('to')} />}</Field>
        <Field label="From" optional="whole day if empty">{(props) => <input {...props} type="time" value={form.start} onChange={set('start')} />}</Field>
        <Field label="Until" optional="whole day if empty">{(props) => <input {...props} type="time" value={form.end} onChange={set('end')} />}</Field>
        <Field label="Note for staff" optional="optional" className="sm:col-span-2">{(props) => <input {...props} maxLength={120} value={form.note} onChange={set('note')} />}</Field>
        {problem && <div className="sm:col-span-2"><Notice>{problem}</Notice></div>}
        {result && <p role="status" className="rounded-md bg-go-wash px-4 py-3 font-semibold text-go sm:col-span-2">{result}</p>}
        <button type="submit" disabled={busy} className="btn btn-amber justify-self-start">Add leave</button>
      </form>
    </section>
  )
}
