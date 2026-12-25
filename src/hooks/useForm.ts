'use client'

import { useState } from 'react'
import { bookingCopy } from '@/content/i18n/booking'
import { ApiError, callApi } from '@/lib/api/client'
import { useLeave } from './useLeave'
import { clearError, validateAll, withoutBlanks, type FieldErrors } from '@/lib/validate'

type Rules = Parameters<typeof validateAll>[1]
type Options = {
  path: string
  initial: Record<string, string>
  rules: Rules
  needsConsent?: boolean
  toBody?: (values: Record<string, string>) => Record<string, unknown>
}

const text = bookingCopy.en.errors

export function describeError(error: unknown): string {
  if (!(error instanceof ApiError)) return text.other
  if (error.code === 'VALIDATION') return 'Please check the marked fields.'
  if (error.code === 'NETWORK') return 'We could not reach our system. Please send it again, or call us.'
  if (error.code === 'RATE_LIMITED') return text.RATE_LIMITED
  return error.message || text.other
}

/** State, checks and sending for the simple public forms. */
export function useForm({ path, initial, rules, needsConsent = true, toBody = (values) => values }: Options) {
  const [values, setValues] = useState<Record<string, string>>({ ...initial, kk_hp: '' })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [consent, setConsent] = useState(false)
  const [tried, setTried] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [problem, setProblem] = useState<string | null>(null)

  useLeave(() => {
    if (status !== 'sent') return
    setValues({ ...initial, kk_hp: '' })
    setConsent(false)
    setTried(false)
    setStatus('idle')
  })

  const set = (name: string, value: string) => {
    setValues((old) => ({ ...old, [name]: value }))
    setErrors((old) => clearError(old, name))
  }
  const message = (name: string) => {
    const code = errors[name]
    if (!code) return undefined
    return name === 'phone' && code !== 'required' ? text.phone : text[code]
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const found = validateAll(values, rules)
    setErrors(found)
    setTried(true)
    setProblem(null)
    if (Object.keys(found).length > 0 || (needsConsent && !consent)) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setStatus('sending')
    try {
      await callApi(path, { method: 'POST', body: { ...toBody(withoutBlanks(values)), ...(needsConsent ? { consent: true } : {}) } })
      setStatus('sent')
    } catch (error) {
      if (error instanceof ApiError) setErrors(error.fields)
      setProblem(describeError(error))
      setStatus('idle')
    }
  }

  const consentError = tried && needsConsent && !consent ? 'We need your agreement to continue.' : undefined
  return { values, set, message, submit, status, problem, consent, setConsent, consentError }
}

export type FormState = ReturnType<typeof useForm>
