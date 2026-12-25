'use client'

import { useEffect, useRef } from 'react'
import type { StaffAppointment } from '@/lib/api/types'
import { patientMessage, whatsappLink } from '@/lib/message'
import { site } from '@/lib/site'
import { formatDate, formatTime } from '@/lib/time'
import { QrCode } from './posters/QrCode'
import { PrintSheet } from './PrintSheet'

/* eslint-disable @next/next/no-img-element -- small static SVG */

type Props = { appointment: StaffAppointment; onNext: () => void }

/** What to tell the patient after a booking at the desk, with a slip to print. */
export function AppointmentSlip({ appointment, onNext }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const { patientName, doctor, date, time, reference, phone } = appointment
  const when = `${formatDate(date)}, ${formatTime(time)}`

  return (
    <div className="pop max-w-3xl">
      <div className="on-amber rounded-md bg-amber p-7 text-[#2b2a29] sm:p-10">
        <h1 ref={heading} tabIndex={-1} className="t-2 outline-none">{patientName} is booked</h1>
        <p className="num mt-4 font-display text-2xl font-semibold leading-snug">{when}</p>
        <p className="text-lg">{doctor.name}</p>
        <p className="mt-6 rounded-md bg-white px-5 py-4">
          Reference
          <span data-testid="reference" className="num block font-display text-4xl font-bold tracking-wide">{reference}</span>
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={onNext} className="btn btn-coal dark:bg-amber dark:text-[#2b2a29]">Next patient</button>
        <button type="button" onClick={() => window.print()} className="btn btn-line">Print a slip</button>
        <a href={whatsappLink(phone, patientMessage(appointment, window.location.origin))} target="_blank" rel="noreferrer" className="btn btn-line">Write on WhatsApp</a>
      </div>
      <PrintSheet page="size: A5 portrait; margin: 12mm">
        <img src="/brand/lockup.svg" alt="" className="h-[16mm] w-auto" />
        <h1 className="mt-[8mm] text-[22pt]">{formatDate(date)}, {formatTime(time)}</h1>
        <div className="mt-[4mm] text-[13pt] leading-normal">
          <p>{doctor.name}</p>
          <p>{patientName}</p>
          <p className="num mt-[6mm]">Reference <strong className="text-[18pt]">{reference}</strong></p>
          <div className="mt-[8mm] flex items-center gap-[6mm]">
            <QrCode link={`${window.location.origin}/manage`} className="size-[32mm] shrink-0" />
            <p>To change or cancel, scan this code or call {site.phone.label}. Keep your reference and mobile number ready.</p>
          </div>
          <p className="mt-[6mm]">{site.address.join(', ')}</p>
        </div>
      </PrintSheet>
    </div>
  )
}
