import type { Metadata } from 'next'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { RouteMap } from '@/components/home/RouteMap'
import { Icon } from '@/components/ui/Icon'
import { PageIntro } from '@/components/ui/PageIntro'
import { site } from '@/lib/site'

export const metadata: Metadata = { title: 'Contact and directions', description: `${site.name}, ${site.address.join(', ')}. Phone ${site.phone.label}.` }

export default function ContactPage() {
  return (
    <>
      <PageIntro title="Contact and directions">
        <p>For anything urgent, please phone. Someone is here day and night.</p>
      </PageIntro>
      <div className="wrap grid gap-14 pb-20 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <p className="grid gap-1 font-display text-3xl font-bold">
            <a href={site.phone.href} className="num hover:underline">{site.phone.label}</a>
            <a href={site.phoneAlt.href} className="num hover:underline">{site.phoneAlt.label}</a>
          </p>
          <p className="mt-4"><a href={`mailto:${site.email}`} className="link text-lg">{site.email}</a></p>
          <address className="mt-6 text-lg not-italic">
            <strong className="block">{site.name}</strong>
            {site.address.map((line) => <span key={line} className="block">{line}</span>)}
          </address>
          <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-amber mt-6"><Icon name="pin" /> Open in Google Maps</a>
        </div>
        <RouteMap />
      </div>
      <section className="bg-panel">
        <div className="wrap band max-w-4xl!">
          <h2 className="t-2 mb-8">Write to us</h2>
          <EnquiryForm />
        </div>
      </section>
    </>
  )
}
