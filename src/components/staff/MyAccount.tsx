'use client'

import { useState } from 'react'
import { Field, Notice } from '@/components/forms/Field'
import { useLeave } from '@/hooks/useLeave'
import { ApiError, callApi } from '@/lib/api/client'
import { MIN_PASSWORD } from '@/lib/password'
import { roleNames } from './access'
import { explainStaffError } from './explain'
import { useStaffUser } from './StaffUserContext'

const empty = { current: '', next: '', again: '' }

export function MyAccount() {
  const user = useStaffUser()
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  useLeave(() => {
    setForm(empty)
    setProblem(null)
    setDone(false)
  })
  const set = (name: keyof typeof empty) => (event: { target: { value: string } }) => setForm({ ...form, [name]: event.target.value })

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setDone(false)
    setProblem(null)
    if (form.next.length < MIN_PASSWORD) return setProblem(`The new password needs at least ${MIN_PASSWORD} characters.`)
    if (form.next !== form.again) return setProblem('The two new passwords are not the same.')
    setBusy(true)
    try {
      await callApi('staff/password', { method: 'POST', staff: true, body: { current: form.current, next: form.next } })
      setForm(empty)
      setDone(true)
    } catch (error) {
      setProblem(error instanceof ApiError && error.fields.current ? 'The present password is not right.' : explainStaffError(error))
    }
    setBusy(false)
  }

  return (
    <div className="max-w-xl">
      <h1 className="t-2">{user.name}</h1>
      <p className="mt-2 text-soft">{user.email}, {roleNames[user.role]}</p>
      <form onSubmit={save} className="mt-6 grid gap-4 rounded-md bg-ground p-6">
        <h2 className="t-3">Change your password</h2>
        <input type="email" autoComplete="username" value={user.email} readOnly hidden />
        <Field label="Present password">{(props) => <input {...props} type="password" required value={form.current} onChange={set('current')} autoComplete="current-password" />}</Field>
        <Field label="New password" hint={`At least ${MIN_PASSWORD} characters. A short sentence works well.`}>{(props) => <input {...props} type="password" required value={form.next} onChange={set('next')} autoComplete="new-password" />}</Field>
        <Field label="New password again">{(props) => <input {...props} type="password" required value={form.again} onChange={set('again')} autoComplete="new-password" />}</Field>
        {problem && <Notice>{problem}</Notice>}
        {done && <p role="status" className="rounded-md bg-go-wash px-4 py-3 font-semibold text-go">Password changed. Other devices have been signed out.</p>}
        <button type="submit" disabled={busy} className="btn btn-amber justify-self-start">Change password</button>
      </form>
    </div>
  )
}
