'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { useHospitalNow } from '@/hooks/useHospitalNow'
import type { Doctor, NextSlot, Speciality } from '@/lib/api/types'
import { site } from '@/lib/site'
import { formatTime, relativeDay } from '@/lib/time'

type Props = { specialities: Speciality[]; doctors: Pick<Doctor, 'slug' | 'name' | 'specialities'>[] }

/** The question most visitors arrive with: who can see me, and how soon? */
export function QuickFinder({ specialities, doctors }: Props) {
  const [speciality, setSpeciality] = useState('')
  const { data: slots, error } = useApi<NextSlot[]>('availability/next')
  const now = useHospitalNow()

  const matches = (slug: string) => {
    const doctor = doctors.find((d) => d.slug === slug)
    return doctor && (!speciality || doctor.specialities.includes(speciality)) ? doctor : undefined
  }
  const best = slots?.find((slot) => matches(slot.doctorSlug))
  const doctor = best && matches(best.doctorSlug)

  return (
    <div className="grid items-center gap-x-8 gap-y-4 rounded-md bg-ground p-5 text-ink dark:bg-panel shadow-[0_18px_40px_-18px_rgb(43_42_41/0.55)] md:grid-cols-[minmax(0,20rem)_1fr_auto]">
      <div>
        <label htmlFor="quick-speciality" className="block font-semibold">
          Who can see me soonest?
        </label>
        <select id="quick-speciality" value={speciality} onChange={(event) => setSpeciality(event.target.value)} className="field mt-1.5">
          <option value="">Any doctor</option>
          {specialities.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <p aria-live="polite" className="min-h-15 self-center">
        {best && doctor && now ? (
          <span key={best.doctorSlug} className="pop block">
            <span className="num block font-display text-2xl font-bold leading-tight first-letter:uppercase">
              {relativeDay(best.date, now.date)} at {formatTime(best.time)}
            </span>
            <span className="text-soft">with {doctor.name}</span>
          </span>
        ) : error ? (
          <span className="text-soft">
            Online times are not loading. Call {site.phone.label} and we will find you a time.
          </span>
        ) : slots ? (
          <span className="text-soft">No time can be booked online just now. Phone {site.phone.label} and we will arrange a visit.</span>
        ) : (
          <span className="text-soft">Checking free times</span>
        )}
      </p>
      {best ? (
        <Link href={`/book?doctor=${best.doctorSlug}`} className="btn btn-amber">
          Book this doctor
        </Link>
      ) : (
        <a href={site.phone.href} className="btn btn-line">
          Call {site.phone.label}
        </a>
      )}
    </div>
  )
}
