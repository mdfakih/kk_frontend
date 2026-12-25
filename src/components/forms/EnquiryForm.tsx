'use client'

import { useForm } from '@/hooks/useForm'
import { FormEnd, Select, Sent, TextArea, TextInput } from './inputs'

const topics = [
  { value: 'general', label: 'A general question' },
  { value: 'callback', label: 'Please call me back' },
  { value: 'insurance', label: 'Insurance and payment' },
  { value: 'records', label: 'Reports and records' },
  { value: 'health-check', label: 'Health check' },
] as const

type Props = { topic?: (typeof topics)[number]['value']; message?: string; messageLabel?: string; button?: string }

export function EnquiryForm({ topic = 'general', message = '', messageLabel = 'Your message', button = 'Send' }: Props) {
  const form = useForm({
    path: 'enquiries',
    initial: { name: '', phone: '', email: '', topic, message },
    rules: { name: { required: true, max: 80 }, phone: { required: true, kind: 'phone' }, email: { kind: 'email', max: 120 }, topic: { required: true }, message: { required: true, max: 1500 } },
  })
  if (form.status === 'sent') return <Sent title="Thank you">Your message has been received. If it is urgent, please phone instead.</Sent>
  return (
    <form onSubmit={form.submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <TextInput form={form} name="name" label="Your name" autoComplete="name" />
      <TextInput form={form} name="phone" label="Mobile number" type="tel" autoComplete="tel-national" />
      <TextInput form={form} name="email" label="Email" type="email" autoComplete="email" optional />
      <Select form={form} name="topic" label="About" options={topics} />
      <TextArea form={form} name="message" label={messageLabel} className="sm:col-span-2" />
      <FormEnd form={form} button={button} consentText="I agree that the hospital may use these details to answer me." />
    </form>
  )
}
