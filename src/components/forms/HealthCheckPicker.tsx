'use client'

import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import type { HealthCheck } from '@/content/patients'
import { EnquiryForm } from './EnquiryForm'

export function HealthCheckPicker({ checks }: { checks: readonly HealthCheck[] }) {
  const [picked, setPicked] = useState(checks[0].id)
  const check = checks.find((item) => item.id === picked) ?? checks[0]
  return (
    <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div>
        <div role="group" aria-label="Health checks" className="grid grid-cols-2 gap-2">
          {checks.map((item) => (
            <button key={item.id} type="button" onClick={() => setPicked(item.id)} aria-pressed={item.id === picked} className="rounded-md border border-line p-4 text-left transition-colors hover:border-ink aria-pressed:border-amber aria-pressed:bg-amber aria-pressed:text-[#2b2a29]">
              <span className="block font-display text-xl font-semibold leading-tight">{item.title}</span>
              <span className="mt-1 block leading-snug">{item.who}</span>
            </button>
          ))}
        </div>
        <ul key={check.id} className="pop mt-8 border-t border-line" aria-live="polite">
          {check.includes.map((item) => <li key={item} className="flex gap-3 border-b border-line py-3 text-lg"><Icon name="check" className="mt-0.5 size-6 text-go" />{item}</li>)}
        </ul>
        <p className="mt-5 text-soft">Proposed contents. The hospital confirms the final list and price before you book.</p>
      </div>
      <div>
        <h2 className="t-3 mb-5">Ask about the {check.title.toLowerCase()}</h2>
        <EnquiryForm key={check.id} topic="health-check" message={`I would like to know the price and a suitable day for the ${check.title.toLowerCase()}.`} button="Ask for price and day" />
      </div>
    </div>
  )
}
