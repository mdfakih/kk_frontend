'use client'

import { site } from '@/lib/site'

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap grid min-h-[60svh] content-center py-20">
      <h1 className="t-1">Something went wrong here</h1>
      <p className="lead mt-5 text-soft">Please try again. If you need help now, call {site.phone.label}.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-amber">Try again</button>
        <a href={site.phone.href} className="btn btn-line num">Call {site.phone.label}</a>
      </div>
    </div>
  )
}
