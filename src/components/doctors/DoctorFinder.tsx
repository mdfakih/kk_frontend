'use client'

import Link from 'next/link'
import { useDeferredValue, useId, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import type { Directory, Doctor } from '@/lib/api/types'
import { site } from '@/lib/site'
import { groupSessions, WEEKDAYS } from '@/lib/time'
import { DoctorAvatar } from './DoctorAvatar'

function matches(doctor: Doctor, names: Map<string, string>, query: string, speciality: string, day: string): boolean {
  if (speciality && !doctor.specialities.includes(speciality)) return false
  if (day && !doctor.sessions.some((session) => session.weekday === Number(day))) return false
  const haystack = [doctor.name, doctor.title, ...doctor.focus, ...doctor.specialities.map((slug) => names.get(slug) ?? '')].join(' ').toLowerCase()
  return query.toLowerCase().split(/\s+/).every((word) => haystack.includes(word))
}

export function DoctorFinder({ directory }: { directory: Directory }) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [speciality, setSpeciality] = useState('')
  const [day, setDay] = useState('')
  const search = useDeferredValue(query)
  const names = new Map(directory.specialities.map((item) => [item.slug, item.name]))
  const found = directory.doctors.filter((doctor) => matches(doctor, names, search, speciality, day))

  return (
    <div>
      <form role="search" onSubmit={(event) => event.preventDefault()} className="grid gap-4 rounded-md bg-panel p-5 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <label htmlFor={`${id}-q`} className="font-semibold">Name or treatment</label>
          <input id={`${id}-q`} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kazi, knee, dialysis" className="field mt-1.5" />
        </div>
        <div>
          <label htmlFor={`${id}-s`} className="font-semibold">Speciality</label>
          <select id={`${id}-s`} value={speciality} onChange={(event) => setSpeciality(event.target.value)} className="field mt-1.5">
            <option value="">All</option>
            {directory.specialities.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="font-semibold">Day</label>
          <select id={`${id}-d`} value={day} onChange={(event) => setDay(event.target.value)} className="field mt-1.5">
            <option value="">Any day</option>
            {WEEKDAYS.map((item) => <option key={item.id} value={item.id}>{item.long}</option>)}
          </select>
        </div>
      </form>
      <p aria-live="polite" className="mt-6 text-soft">{found.length === 1 ? '1 doctor' : `${found.length} doctors`}</p>
      <ul className="mt-3 grid gap-x-8 border-t border-line lg:grid-cols-2">
        {found.map((doctor) => (
          <li key={doctor.slug} className="border-b border-line">
            <Link href={`/doctors/${doctor.slug}`} className="group flex h-full gap-5 py-6">
              <DoctorAvatar name={doctor.name} slug={doctor.slug} photo={doctor.photo} className="h-28 w-22" />
              <span className="min-w-0">
                <span className="block font-display text-2xl font-semibold leading-tight group-hover:underline group-hover:decoration-amber group-hover:decoration-3 group-hover:underline-offset-4">{doctor.name}</span>
                <span className="mt-1 block leading-snug">{doctor.title}</span>
                <span className="mt-1 block text-soft">{doctor.qualifications.join(', ')}</span>
                <span className="num mt-2 block font-semibold text-amber-ink">
                  {doctor.sessions.length > 0 ? groupSessions(doctor.sessions).map((group) => `${group.days}, ${group.times.join(' and ')}`).join('; ') : 'On call, by phone'}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {found.length === 0 && (
        <div className="py-12 text-lg">
          <p>No doctor matches all of that. Try fewer words, or let us help.</p>
          <a href={site.phone.href} className="btn btn-line num mt-5"><Icon name="phone" /> {site.phone.label}</a>
        </div>
      )}
    </div>
  )
}
