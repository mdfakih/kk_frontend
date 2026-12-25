'use client'

import { Notice } from '@/components/forms/Field'
import { useApi } from '@/hooks/useApi'
import type { PosterCount } from '@/lib/api/types'
import { explainStaffError } from '../explain'

const day = (iso: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(iso))

/** Which places bring bookings, so the hospital knows where another poster is worth it. */
export function PosterCounts() {
  const { data, error } = useApi<PosterCount[]>('staff/posters', { staff: true })
  return (
    <section className="rounded-md bg-ground p-6" aria-labelledby="counts-title">
      <h2 id="counts-title" className="t-3">Bookings from each poster</h2>
      <p className="mt-1 text-soft">Last 90 days</p>
      {error && <div className="mt-4"><Notice>{explainStaffError(error)}</Notice></div>}
      {data?.length === 0 && <p className="mt-4">Nobody has booked through a code yet.</p>}
      {Boolean(data?.length) && (
        <table className="num mt-4 w-full text-left">
          <thead><tr className="border-b border-line"><th className="py-2 pr-4">Place</th><th className="py-2 pr-4 text-right">Bookings</th><th className="py-2 text-right">Last one</th></tr></thead>
          <tbody>
            {data?.map((row) => (
              <tr key={row.place ?? ''} className="border-b border-line">
                <td className="break-all py-2 pr-4 font-semibold">{row.place ?? 'No place given'}</td>
                <td className="py-2 pr-4 text-right font-display text-xl font-bold">{row.bookings}</td>
                <td className="py-2 text-right text-soft">{day(row.lastBookedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
