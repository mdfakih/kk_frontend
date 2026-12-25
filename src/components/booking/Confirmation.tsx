'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import type { BookingCopy } from '@/content/i18n/booking'
import type { Appointment } from '@/lib/api/types'
import { appointmentToIcs } from '@/lib/calendar'
import { site } from '@/lib/site'
import { formatDate, formatTime } from '@/lib/time'

type Props = { appointment: Appointment; copy: BookingCopy; locale: string; onAnother: () => void }

export function Confirmation({ appointment, copy, locale, onAnother }: Props) {
  const [copied, setCopied] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  const { reference, doctor, date, time } = appointment
  const message = `${doctor.name}, ${formatDate(date)} at ${formatTime(time)}. ${site.name}, ${site.address.join(', ')}. Reference ${reference}. Phone ${site.phone.label}.`

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(reference)
      setCopied(true)
    } catch {
      setCopied(false) // The reference is on screen and can be selected by hand.
    }
  }
  const saveToCalendar = () => {
    const url = URL.createObjectURL(new Blob([appointmentToIcs(appointment)], { type: 'text/calendar' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `kazi-hospital-${reference}.ics` })
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="pop mx-auto max-w-3xl">
      <div className="on-amber rounded-md bg-amber p-7 text-[#2b2a29] sm:p-10">
        <span className="grid size-14 place-items-center rounded-full bg-[#2b2a29] text-amber">
          <Icon name="check" className="size-8" />
        </span>
        <h1 ref={heading} tabIndex={-1} className="t-2 mt-5 outline-none">
          {copy.doneTitle}
        </h1>
        <p className="num mt-5 font-display text-2xl font-semibold leading-snug">
          {formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' }, locale)}, <span dir="ltr">{formatTime(time)}</span>
        </p>
        <p className="text-lg" dir="ltr">
          {doctor.name}
        </p>
        <p className="text-lg">{appointment.patientName}</p>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-md bg-white px-5 py-4">
          <p>
            <span className="block">{copy.reference}</span>
            <span data-testid="reference" dir="ltr" className="num block font-display text-4xl font-bold tracking-wide">
              {reference}
            </span>
          </p>
          <button type="button" onClick={copyReference} className="btn btn-coal btn-sm no-print">
            {copied ? copy.copied : copy.copy}
          </button>
        </div>
        <p className="mt-4">{copy.doneText}</p>
      </div>
      <div className="no-print mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={saveToCalendar} className="btn btn-line btn-sm">
          <Icon name="calendar" /> {copy.calendar}
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn btn-line btn-sm">
          {copy.whatsapp}
        </a>
        <button type="button" onClick={() => window.print()} className="btn btn-line btn-sm">
          {copy.print}
        </button>
        <Link href="/manage" className="btn btn-line btn-sm">
          {copy.manage}
        </Link>
        <button type="button" onClick={onAnother} className="btn btn-sm underline underline-offset-4">
          {copy.another}
        </button>
      </div>
    </div>
  )
}
