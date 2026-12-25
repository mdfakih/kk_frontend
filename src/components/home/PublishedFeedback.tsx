'use client'

import { Stars } from '@/components/ui/Stars'
import { useApi } from '@/hooks/useApi'
import type { PublicFeedback } from '@/lib/api/types'

/** Real words from patients, shown only after staff approve them. Nothing is shown until then. */
export function PublishedFeedback() {
  const { data } = useApi<PublicFeedback[]>('feedback')
  if (!data || data.length === 0) return null
  return (
    <section aria-labelledby="feedback-title" className="wrap band">
      <h2 id="feedback-title" className="t-1">What patients tell us</h2>
      <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
        {data.slice(0, 6).map((item) => (
          <li key={`${item.name}-${item.date}`} className="border-t-2 border-ink pt-5">
            <Stars value={item.rating} />
            <p className="mt-3 text-lg">{item.message}</p>
            <p className="mt-3 text-soft">{item.name}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
