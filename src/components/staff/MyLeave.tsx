'use client'

import { useApi } from '@/hooks/useApi'
import type { StaffDoctor } from '@/lib/api/types'
import { groupSessions } from '@/lib/time'
import { LeaveEditor } from './LeaveEditor'
import { useStaffUser } from './StaffUserContext'

/** A doctor's own leave. Weekly hours are shown for reference; the front desk changes them. */
export function MyLeave() {
  const { doctor } = useStaffUser()
  const { data } = useApi<StaffDoctor[]>('staff/doctors', { staff: true })
  if (!doctor) return <p className="rounded-md bg-ground p-8 text-lg">This account is not linked to a doctor.</p>
  const hours = data?.[0] ? groupSessions(data[0].sessions) : []
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      <LeaveEditor doctorSlug={doctor.slug} />
      <section className="rounded-md bg-ground p-6" aria-labelledby="my-hours">
        <h2 id="my-hours" className="t-3">Your clinic hours</h2>
        <ul className="num mt-4 border-t border-line">
          {hours.map((line) => <li key={line.days} className="flex justify-between gap-4 border-b border-line py-2.5"><span className="font-semibold">{line.days}</span><span className="text-right">{line.times.map((time) => <span key={time} className="block">{time}</span>)}</span></li>)}
        </ul>
        <p className="mt-4 text-soft">Ask the front desk to change these.</p>
      </section>
    </div>
  )
}
