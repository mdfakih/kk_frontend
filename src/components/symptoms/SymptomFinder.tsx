'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { SpecialityIcon } from '@/components/ui/SpecialityIcon'
import { searchSymptoms, symptomGroups, type Symptom } from '@/content/symptoms'
import type { Doctor, Speciality } from '@/lib/api/types'
import { ambulance, site } from '@/lib/site'

type Props = { specialities: Speciality[]; doctors: Pick<Doctor, 'slug' | 'name' | 'specialities'>[] }

export function SymptomFinder({ specialities, doctors }: Props) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [groupId, setGroupId] = useState(symptomGroups[0].id)
  const [picked, setPicked] = useState<Symptom | null>(null)

  const searching = query.trim().length > 1
  const list = searching ? searchSymptoms(query) : (symptomGroups.find((group) => group.id === groupId)?.symptoms ?? [])

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
      <div>
        <label htmlFor={`${id}-search`} className="block font-semibold">
          What is troubling you?
        </label>
        <div className="relative mt-1.5">
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-soft" />
          <input id={`${id}-search`} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="knee, headache, khansi, daant" className="field pl-11!" autoComplete="off" />
        </div>
        {!searching && (
          <div role="group" aria-label="Part of the body" className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {symptomGroups.map((group) => (
              <button key={group.id} type="button" onClick={() => setGroupId(group.id)} aria-pressed={group.id === groupId} className="min-h-11 rounded-md border border-line px-3 py-1.5 font-display font-medium leading-tight max-sm:text-left transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground">
                {group.label}
              </button>
            ))}
          </div>
        )}
        <ul key={searching ? 'search' : groupId} className="pop mt-5 border-t border-line">
          {list.map((symptom) => (
            <li key={symptom.id} className="border-b border-line">
              <button type="button" onClick={() => setPicked(symptom)} aria-pressed={picked?.id === symptom.id} className="flex min-h-13 w-full items-center justify-between gap-4 py-2.5 text-left text-lg hover:bg-panel aria-pressed:font-semibold">
                {symptom.text}
                <Icon name={picked?.id === symptom.id ? 'check' : 'arrow'} className="size-5 text-amber-ink" />
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="py-5 text-soft">Nothing matches that word. Try another, or call {site.phone.label} and tell us.</li>}
        </ul>
      </div>
      <div aria-live="polite" className="lg:sticky lg:top-28 lg:self-start">
        <Answer key={picked?.id} symptom={picked} specialities={specialities} doctors={doctors} />
      </div>
    </div>
  )
}

function Answer({ symptom, specialities, doctors }: Props & { symptom: Symptom | null }) {
  if (!symptom) {
    return (
      <div className="rounded-md bg-panel p-7">
        <p className="t-3 font-display font-semibold">Pick what fits best</p>
        <p className="mt-2 text-soft">We will show which kind of doctor looks after it. This is a signpost, not a diagnosis.</p>
      </div>
    )
  }
  const { outcome } = symptom

  if (outcome.kind === 'emergency') {
    return (
      <div role="alert" className="pop rounded-md bg-[#c22c1f] p-7 text-white">
        <Icon name="alert" className="size-9" />
        <p className="t-3 mt-3 font-display font-bold">This needs emergency care now</p>
        <p className="mt-2">Do not wait for an appointment. Come straight to us, or call. We are open at this moment.</p>
        <div className="mt-6 grid gap-3">
          <a href={site.phone.href} className="btn num bg-white text-[#a32318]"><Icon name="phone" /> Call {site.phone.label}</a>
          <a href={ambulance.href} className="btn btn-line">Ambulance {ambulance.label}</a>
        </div>
        {symptom.id === 'self-harm' && (
          <p className="mt-5">
            You are not alone in this. Tele-MANAS, the government helpline, answers day and night on{' '}
            <a href="tel:14416" className="font-semibold underline underline-offset-4">14416</a>.
          </p>
        )}
      </div>
    )
  }

  if (outcome.kind === 'call') {
    return (
      <div className="pop rounded-md bg-panel p-7">
        <p className="t-3 font-display font-semibold">Best to call us</p>
        <p className="mt-2 text-soft">{outcome.why}</p>
        <a href={site.phone.href} className="btn btn-amber num mt-6"><Icon name="phone" /> {site.phone.label}</a>
      </div>
    )
  }

  const speciality = specialities.find((item) => item.slug === outcome.slug)
  const team = doctors.filter((doctor) => doctor.specialities.includes(outcome.slug))
  return (
    <div className="on-amber pop rounded-md bg-amber p-7 text-[#2b2a29]">
      <SpecialityIcon slug={outcome.slug} className="size-14" />
      <p className="mt-4">Start with</p>
      <p className="t-2 font-display font-bold leading-none">{speciality?.name}</p>
      <p className="mt-3">{team.map((doctor) => doctor.name).join(', ')}</p>
      <div className="mt-6 grid gap-3">
        <Link href={`/book?speciality=${outcome.slug}`} className="btn btn-coal">See free times</Link>
        <Link href={`/specialities/${outcome.slug}`} className="btn btn-line">Read about it</Link>
      </div>
    </div>
  )
}
