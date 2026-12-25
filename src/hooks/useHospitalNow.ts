'use client'

import { useEffect, useState } from 'react'
import { hospitalNow, type HospitalNow } from '@/lib/time'

const REFRESH_MS = 30_000

/** Current time in Bhiwandi. Null while server-rendering, because "now" cannot be prerendered. */
export function useHospitalNow(): HospitalNow | null {
  const [now, setNow] = useState<HospitalNow | null>(null)
  useEffect(() => {
    const update = () => setNow(hospitalNow())
    const first = requestAnimationFrame(update)
    const timer = setInterval(update, REFRESH_MS)
    return () => {
      cancelAnimationFrame(first)
      clearInterval(timer)
    }
  }, [])
  return now
}
