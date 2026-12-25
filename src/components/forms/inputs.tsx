import Link from 'next/link'
import type { FormState } from '@/hooks/useForm'
import { Consent, Field, Notice, Trap } from './Field'

type InputProps = { form: FormState; name: string; label: string; hint?: string; optional?: boolean; className?: string }

export function TextInput({ form, name, label, hint, optional, className, ...input }: InputProps & Omit<React.ComponentProps<'input'>, 'form' | 'name' | 'className'>) {
  return (
    <Field label={label} hint={hint} optional={optional ? 'optional' : undefined} error={form.message(name)} className={className}>
      {(props) => <input {...input} {...props} name={name} value={form.values[name]} onChange={(event) => form.set(name, event.target.value)} />}
    </Field>
  )
}

export function TextArea({ form, name, label, hint, optional, className, rows = 4 }: InputProps & { rows?: number }) {
  return (
    <Field label={label} hint={hint} optional={optional ? 'optional' : undefined} error={form.message(name)} className={className}>
      {(props) => <textarea {...props} name={name} rows={rows} value={form.values[name]} onChange={(event) => form.set(name, event.target.value)} />}
    </Field>
  )
}

export function Select({ form, name, label, options, optional, className }: InputProps & { options: readonly { value: string; label: string }[] }) {
  return (
    <Field label={label} optional={optional ? 'optional' : undefined} error={form.message(name)} className={className}>
      {(props) => (
        <select {...props} name={name} value={form.values[name]} onChange={(event) => form.set(name, event.target.value)}>
          <option value="" />
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      )}
    </Field>
  )
}

export function FormEnd({ form, consentText, button }: { form: FormState; consentText?: string; button: string }) {
  return (
    <div className="grid gap-4 sm:col-span-2">
      <Trap value={form.values.kk_hp} onChange={(value) => form.set('kk_hp', value)} />
      {consentText && (
        <Consent checked={form.consent} onChange={form.setConsent} error={form.consentError}>
          {consentText} <Link href="/privacy" target="_blank" className="link">Privacy</Link>
        </Consent>
      )}
      {form.problem && <Notice>{form.problem}</Notice>}
      <button type="submit" disabled={form.status === 'sending'} className="btn btn-amber sm:justify-self-start sm:px-10">
        {form.status === 'sending' ? 'Sending' : button}
      </button>
    </div>
  )
}

export function Sent({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="status" className="on-amber pop rounded-md bg-amber p-8 text-[#2b2a29]">
      <p className="t-2 font-display font-bold leading-none">{title}</p>
      <p className="mt-3 text-lg">{children}</p>
    </div>
  )
}
