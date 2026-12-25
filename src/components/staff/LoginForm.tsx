'use client'

import { useState } from 'react'
import { HeaderLogo } from '@/components/chrome/Logo'
import { Field, Notice } from '@/components/forms/Field'
import { ApiError, callApi } from '@/lib/api/client'

export function LoginForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      await callApi('staff/login', { method: 'POST', staff: true, body: { email, password } })
      onDone()
    } catch (error) {
      const code = error instanceof ApiError ? error.code : ''
      setProblem(
        code === 'RATE_LIMITED' ? 'Too many tries. Wait 15 minutes and try again.' : code === 'NETWORK' ? 'The server is not answering. Try again in a moment.' : 'That email and password do not match.',
      )
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-panel px-5">
      <form onSubmit={submit} className="grid w-full max-w-md gap-5 rounded-md bg-ground p-8">
        <HeaderLogo />
        <h1 className="t-2">Staff desk</h1>
        <Field label="Email">{(props) => <input {...props} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" />}</Field>
        <Field label="Password">{(props) => <input {...props} type="password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />}</Field>
        {problem && <Notice>{problem}</Notice>}
        <button type="submit" disabled={busy} className="btn btn-amber">{busy ? 'Signing in' : 'Sign in'}</button>
      </form>
    </main>
  )
}
