'use client'

import { useForm } from '@/hooks/useForm'
import { FormEnd, Select, Sent, TextArea, TextInput } from './inputs'

const departments = ['Doctors', 'Nursing', 'Operation theatre', 'Laboratory and diagnostics', 'Pharmacy', 'Physiotherapy', 'Front desk and administration', 'Housekeeping and support'].map((name) => ({ value: name, label: name }))

export function CareerForm() {
  const form = useForm({
    path: 'applications',
    initial: { name: '', phone: '', email: '', department: '', qualification: '', experienceYears: '', message: '' },
    rules: {
      name: { required: true, max: 80 },
      phone: { required: true, kind: 'phone' },
      email: { required: true, kind: 'email', max: 120 },
      department: { required: true, max: 120 },
      qualification: { required: true, max: 120 },
      experienceYears: { required: true, kind: 'integer', from: 0, to: 60 },
      message: { max: 1500 },
    },
    toBody: ({ experienceYears, ...rest }) => ({ ...rest, experienceYears: Number(experienceYears) }),
  })
  if (form.status === 'sent') return <Sent title="Application received">Thank you for wanting to work with us. We will call if there is a place that fits.</Sent>
  return (
    <form onSubmit={form.submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <TextInput form={form} name="name" label="Full name" autoComplete="name" />
      <TextInput form={form} name="phone" label="Mobile number" type="tel" autoComplete="tel-national" />
      <TextInput form={form} name="email" label="Email" type="email" autoComplete="email" />
      <Select form={form} name="department" label="Department" options={departments} />
      <TextInput form={form} name="qualification" label="Highest qualification" hint="For example B.Sc. Nursing, DMLT" />
      <TextInput form={form} name="experienceYears" label="Years of experience" inputMode="numeric" />
      <TextArea form={form} name="message" label="Tell us about your work" optional className="sm:col-span-2" />
      <FormEnd form={form} button="Send application" consentText="I agree that the hospital may keep these details to consider me for a job." />
    </form>
  )
}
