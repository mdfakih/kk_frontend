import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'
import { site } from '@/lib/site'

export function ClosingBand({ title = 'Tell us what hurts. We will find the right doctor.' }: { title?: string }) {
  return (
    <section className="no-print on-amber bg-amber text-[#2b2a29]">
      <div className="wrap grid items-end gap-8 py-16 lg:grid-cols-[1.6fr_1fr] lg:py-24">
        <h2 className="t-1 rise max-w-[17ch]">{title}</h2>
        <div className="grid gap-3">
          <Link href="/book" className="btn btn-coal">
            <Icon name="calendar" /> Book an appointment
          </Link>
          <a href={site.phone.href} className="btn btn-line num">
            <Icon name="phone" /> Call {site.phone.label}
          </a>
        </div>
      </div>
      <div className="selvedge" aria-hidden="true" />
    </section>
  )
}
