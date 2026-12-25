import type { Metadata } from 'next'
import Image from 'next/image'
import day from '@/assets/photos/facade-day.webp'
import { ClosingBand } from '@/components/chrome/ClosingBand'
import { directors } from '@/content/directors'
import { getDirectory } from '@/lib/api/directory'
import { site } from '@/lib/site'

export const metadata: Metadata = { title: 'About us', description: 'A multispeciality hospital in Bhiwandi, run by doctors who live and work here.' }

export default async function AboutPage() {
  const { doctors, specialities } = await getDirectory()
  const facts = [
    { value: site.beds, label: 'beds' },
    { value: doctors.length, label: 'consultants' },
    { value: specialities.length, label: 'specialities' },
    { value: 24, label: 'hours open, every day' },
  ]
  return (
    <>
      <div className="wrap pb-12 pt-12 lg:pt-20">
        <h1 className="t-hero max-w-[14ch] max-sm:text-[2.1rem]">Bhiwandi’s own multispeciality hospital</h1>
        <p className="lead mt-8">
          Khatoonbi Kazi Multispeciality Hospital brings medical, surgical, diagnostic and therapeutic care together in Bhusar Mohalla. It has served this township for more than 20 years.
        </p>
      </div>
      <Image src={day} alt="The hospital entrance in Bhusar Mohalla" placeholder="blur" priority sizes="100vw" className="h-[min(60vw,34rem)] w-full object-cover object-[30%_12%]" />
      <section aria-label="The hospital in numbers" className="on-amber bg-amber text-[#2b2a29]">
        <dl className="wrap grid grid-cols-2 gap-8 py-12 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse">
              <dt className="text-lg">{fact.label}</dt>
              <dd className="num font-display text-6xl font-bold leading-none">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="wrap band grid gap-20">
        {directors.map((person) => (
          <article key={person.name} className="grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-16">
            <div>
              <Image src={person.photo} alt={`Portrait of ${person.name}`} width={125} height={155} className="h-40 w-auto rounded-md" />
              <h2 className="t-3 mt-4">{person.name}</h2>
              <p className="text-soft">{person.role}</p>
            </div>
            <div className="lead grid max-w-[40em] gap-5">{person.letter.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          </article>
        ))}
      </section>
      <ClosingBand />
    </>
  )
}
