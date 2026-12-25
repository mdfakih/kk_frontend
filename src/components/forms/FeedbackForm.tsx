'use client'

import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { useForm } from '@/hooks/useForm'
import { Consent } from './Field'
import { FormEnd, Sent, TextArea, TextInput } from './inputs'

const words = ['', 'Poor', 'Could be better', 'All right', 'Good', 'Excellent']

export function FeedbackForm() {
  const [mayPublish, setMayPublish] = useState(false)
  const form = useForm({
    path: 'feedback',
    needsConsent: false,
    initial: { name: '', rating: '', message: '', department: '' },
    rules: { name: { required: true, max: 80 }, rating: { required: true }, message: { required: true, max: 1500 }, department: { max: 120 } },
    toBody: ({ rating, ...rest }) => ({ ...rest, rating: Number(rating), mayPublish }),
  })
  if (form.status === 'sent') return <Sent title="Thank you for telling us">Every message is read by the hospital.</Sent>
  const rating = Number(form.values.rating)
  const ratingError = form.message('rating')
  return (
    <form onSubmit={form.submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className="font-semibold">How was your visit?</legend>
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <label key={star} className="cursor-pointer rounded-md p-1 has-focus-visible:outline-3 has-focus-visible:outline-amber">
              <input type="radio" name="rating" value={star} checked={rating === star} onChange={() => form.set('rating', String(star))} aria-label={`${star}, ${words[star]}`} className="sr-only" />
              <Icon name="star" className={`size-10 transition-transform hover:scale-110 ${star <= rating ? 'fill-amber text-amber' : 'text-soft'}`} />
            </label>
          ))}
          <span className="ml-3 text-lg font-semibold">{words[rating] ?? ''}</span>
        </div>
        {ratingError && <p className="font-semibold text-alert">{ratingError}</p>}
      </fieldset>
      <TextInput form={form} name="name" label="Your name" autoComplete="name" />
      <TextInput form={form} name="department" label="Doctor or department" optional />
      <TextArea form={form} name="message" label="What went well, and what did not?" className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <Consent checked={mayPublish} onChange={setMayPublish}>You may show my name, rating and words on this website.</Consent>
      </div>
      <FormEnd form={form} button="Send feedback" />
    </form>
  )
}
