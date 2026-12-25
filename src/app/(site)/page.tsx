import Image from 'next/image'
import Link from 'next/link'
import { ClosingBand } from '@/components/chrome/ClosingBand'
import { CriticalCare } from '@/components/home/CriticalCare'
import { DayNight } from '@/components/home/DayNight'
import { Hero } from '@/components/home/Hero'
import { PublishedFeedback } from '@/components/home/PublishedFeedback'
import { QuickFinder } from '@/components/home/QuickFinder'
import { RouteMap } from '@/components/home/RouteMap'
import { SpecialityIndex } from '@/components/home/SpecialityIndex'
import { WeekTimetable } from '@/components/home/WeekTimetable'
import { SymptomFinder } from '@/components/symptoms/SymptomFinder'
import { directors, promise } from '@/content/directors'
import { getDirectory } from '@/lib/api/directory'
import { site } from '@/lib/site'

export default async function HomePage() {
  const directory = await getDirectory()
  const { doctors, specialities } = directory
  const brief = doctors.map(({ slug, name, specialities }) => ({ slug, name, specialities }))

  return (
    <>
      <Hero doctorCount={doctors.length} specialityCount={specialities.length}>
        <QuickFinder specialities={specialities} doctors={brief} />
      </Hero>
      <div className="selvedge" aria-hidden="true" />

      <section aria-labelledby="specialities-title" className="wrap band">
        <div className="mb-10 grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
          <h2 id="specialities-title" className="t-1 rise">From a toothache to brain surgery, one address</h2>
          <p className="lead text-soft">Fourteen specialities work side by side, so one visit can answer more than one question.</p>
        </div>
        <SpecialityIndex directory={directory} />
      </section>

      <DayNight />

      <section aria-labelledby="week-title" className="wrap band">
        <h2 id="week-title" className="t-1 rise">Who is in, and when</h2>
        <p className="lead mb-8 mt-5 text-soft">Regular outpatient hours. Choose a day, then a doctor, to see the times still free.</p>
        <WeekTimetable doctors={doctors} />
      </section>

      <CriticalCare />

      <section aria-labelledby="symptoms-title" className="wrap band">
        <h2 id="symptoms-title" className="t-1 rise mb-10">Not sure which doctor you need?</h2>
        <SymptomFinder specialities={specialities} doctors={brief} />
      </section>

      <section aria-label="A promise from the family who run the hospital" className="bg-panel">
        <div className="wrap band">
          <figure>
            <blockquote className="t-1 rise font-display font-bold">
              {promise.lines.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </blockquote>
            <figcaption className="mt-6 text-soft">{promise.source}</figcaption>
          </figure>
          <div className="mt-14 grid gap-10 md:grid-cols-2">
            {directors.map((person) => (
              <div key={person.name} className="flex gap-5">
                <Image src={person.photo} alt={`Portrait of ${person.name}`} width={125} height={155} className="h-34 w-auto shrink-0 rounded-md" />
                <div>
                  <h3 className="t-3">{person.name}</h3>
                  <p className="text-soft">{person.role}</p>
                  <p className="mt-3">{person.letter[person.letter.length - 1]}</p>
                </div>
              </div>
            ))}
          </div>
          <Link href="/about" className="link mt-10 inline-block">Read their letters</Link>
        </div>
      </section>

      <PublishedFeedback />

      <section aria-labelledby="visit-title" className="wrap band grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <h2 id="visit-title" className="t-1 rise">Opposite Hindustani Masjid</h2>
          <address className="lead mt-6 not-italic">
            {site.address.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </address>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-amber">Open in Google Maps</a>
            <Link href="/contact" className="btn btn-line">Contact us</Link>
          </div>
        </div>
        <RouteMap />
      </section>

      <ClosingBand />
    </>
  )
}
