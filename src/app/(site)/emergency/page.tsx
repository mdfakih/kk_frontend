import type { Metadata } from 'next'
import { RouteMap } from '@/components/home/RouteMap'
import { Icon } from '@/components/ui/Icon'
import { firstAid, redFlags } from '@/content/emergency'
import { ambulance, nationalEmergency, site } from '@/lib/site'

export const metadata: Metadata = { title: 'Emergency, open 24 hours', description: 'Emergency care in Bhiwandi, day and night. Phone numbers, warning signs and what to do until help arrives.' }

export default function EmergencyPage() {
  return (
    <>
      <section className="bg-[#c22c1f] text-white [&_:focus-visible]:outline-white">
        <div className="wrap grid gap-10 py-12 lg:grid-cols-[1.3fr_1fr] lg:py-20">
          <div>
            <h1 className="t-1">Emergency. Open now, open always.</h1>
            <p className="lead mt-5">Come straight in. {site.address[0]}, {site.address[1].toLowerCase().replace('hindustani masjid', 'Hindustani Masjid')}, Bhiwandi. You do not need an appointment.</p>
          </div>
          <div className="grid content-center gap-3">
            <a href={site.phone.href} className="btn num bg-white text-2xl text-[#a32318]"><Icon name="phone" className="size-6" /> {site.phone.label}</a>
            <a href={site.phoneAlt.href} className="btn btn-line num text-xl">{site.phoneAlt.label}</a>
            <div className="grid grid-cols-2 gap-3">
              <a href={ambulance.href} className="btn btn-line">Ambulance {ambulance.label}</a>
              <a href={nationalEmergency.href} className="btn btn-line">Any emergency {nationalEmergency.label}</a>
            </div>
            <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-line"><Icon name="pin" /> Directions</a>
          </div>
        </div>
      </section>

      <section className="wrap py-14 lg:py-20">
        <h2 className="t-2">Come now if you see any of these</h2>
        <ul className="mt-6 grid border-t border-line md:grid-cols-2 md:gap-x-10">
          {redFlags.map((flag) => <li key={flag} className="flex gap-4 border-b border-line py-3.5 text-xl leading-snug"><Icon name="alert" className="mt-0.5 size-6 text-alert" />{flag}</li>)}
        </ul>
      </section>

      <section className="bg-panel">
        <div className="wrap band">
          <h2 className="t-2">Until help arrives</h2>
          <div className="mt-8 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {firstAid.map((topic) => (
              <article key={topic.id} className="border-t-2 border-ink pt-5">
                <h3 className="t-3">{topic.title}</h3>
                <ol className="mt-3 grid list-decimal gap-2 pl-5 marker:font-semibold">
                  {topic.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
                </ol>
                <p className="mt-3 font-semibold text-alert">{topic.avoid}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap band"><h2 className="t-2 mb-8">How to reach us</h2><RouteMap /></section>
    </>
  )
}
