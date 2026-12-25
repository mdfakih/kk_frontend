'use client'

import Link from 'next/link'
import { useApi } from '@/hooks/useApi'
import type { NextSlot } from '@/lib/api/types'
import { formatTime, hospitalNow, relativeDay } from '@/lib/time'

export function NextFree({ doctorSlug }: { doctorSlug: string }) {
  const { data } = useApi<NextSlot[]>('availability/next')
  const slot = data?.find((item) => item.doctorSlug === doctorSlug)
  return (
    <div>
      <p className="num min-h-8 text-lg" aria-live="polite">
        {slot && <>Next free time: <strong>{relativeDay(slot.date, hospitalNow().date)} at {formatTime(slot.time)}</strong></>}
      </p>
      <Link href={`/book?doctor=${doctorSlug}`} className="btn btn-coal mt-3">See free times and book</Link>
    </div>
  )
}
