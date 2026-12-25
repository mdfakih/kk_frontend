'use client'

import { useState } from 'react'
import { Notice } from '@/components/forms/Field'
import { useApi } from '@/hooks/useApi'
import { callApi } from '@/lib/api/client'
import type { StaffDoctor } from '@/lib/api/types'
import { explainStaffError } from './explain'
import { HoursEditor } from './HoursEditor'
import { LeaveEditor } from './LeaveEditor'

export function DoctorsDesk() {
  const { data: doctors, error, reload } = useApi<StaffDoctor[]>('staff/doctors', { staff: true })
  const [slug, setSlug] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  if (error) return <Notice>{explainStaffError(error)}</Notice>
  if (!doctors) return <p className="text-soft">Loading doctors</p>
  const doctor = doctors.find((item) => item.slug === slug) ?? doctors[0]

  const patch = async (body: { active?: boolean; bookingMode?: 'online' | 'call' }) => {
    setProblem(null)
    try {
      await callApi(`staff/doctors/${doctor.slug}`, { method: 'PATCH', staff: true, body })
      reload()
    } catch (caught) {
      setProblem(explainStaffError(caught))
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[19rem_1fr]">
      <div>
        <label htmlFor="doctor-pick" className="mb-1.5 block font-semibold lg:hidden">Doctor</label>
        <select id="doctor-pick" value={doctor.slug} onChange={(event) => setSlug(event.target.value)} className="field lg:hidden">
          {doctors.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
        <ul className="hidden gap-0.5 lg:grid">
          {doctors.map((item) => (
            <li key={item.slug}>
              <button type="button" onClick={() => setSlug(item.slug)} aria-pressed={item.slug === doctor.slug} className="w-full rounded-md px-3 py-2 text-left leading-tight hover:bg-ground aria-pressed:bg-ground aria-pressed:font-semibold">
                {item.name}
                {!item.active && <span className="block text-soft">Hidden from the website</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div key={doctor.slug} className="grid gap-6">
        <section className="rounded-md bg-ground p-6">
          <h1 className="t-2">{doctor.name}</h1>
          <p className="mt-1 text-soft">{doctor.title}</p>
          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
            <label className="flex items-center gap-3"><input type="checkbox" checked={doctor.active} onChange={(event) => patch({ active: event.target.checked })} className="size-6 accent-[#2b2a29] dark:accent-amber" /> Shown on the website</label>
            <label className="flex items-center gap-3"><input type="checkbox" checked={doctor.bookingMode === 'online'} onChange={(event) => patch({ bookingMode: event.target.checked ? 'online' : 'call' })} className="size-6 accent-[#2b2a29] dark:accent-amber" /> Can be booked online</label>
          </div>
          {problem && <div className="mt-4"><Notice>{problem}</Notice></div>}
        </section>
        <HoursEditor key={JSON.stringify(doctor.sessions)} doctor={doctor} onSaved={reload} />
        <LeaveEditor doctorSlug={doctor.slug} />
      </div>
    </div>
  )
}
