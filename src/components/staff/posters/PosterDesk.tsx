'use client'

import { useState } from 'react'
import { Field, Notice } from '@/components/forms/Field'
import { languages, type Lang } from '@/content/i18n/types'
import { useApi } from '@/hooks/useApi'
import type { Speciality, StaffDoctor } from '@/lib/api/types'
import { checkAddress, placeCode, posterLink, type AddressCheck, type PosterTarget } from '@/lib/poster'
import { PrintSheet } from '../PrintSheet'
import { downloadCode } from './download'
import { PosterCounts } from './PosterCounts'
import { PosterSheet } from './PosterSheet'
import { paperSizes, type SizeId } from './sizes'

const targets: readonly { id: PosterTarget; label: string }[] = [
  { id: 'book', label: 'Book any doctor' },
  { id: 'doctor', label: 'Book one doctor' },
  { id: 'speciality', label: 'Book in one speciality' },
  { id: 'symptoms', label: 'Which doctor do I need?' },
  { id: 'manage', label: 'Change or cancel an appointment' },
  { id: 'feedback', label: 'Give feedback' },
]
const addressProblems: Record<Exclude<AddressCheck['problem'], null>, string> = {
  invalid: 'This is not a web address.',
  local: 'This address works only on this computer or network. Enter the public address before you print.',
  insecure: 'Use the address that starts with https.',
}

export function PosterDesk({ specialities }: { specialities: Speciality[] }) {
  const { data: allDoctors } = useApi<StaffDoctor[]>('staff/doctors', { staff: true })
  const [target, setTarget] = useState<PosterTarget>('book')
  const [doctorSlug, setDoctorSlug] = useState('')
  const [specialitySlug, setSpecialitySlug] = useState('')
  const [lang, setLang] = useState<Lang>('hi')
  const [sizeId, setSizeId] = useState<SizeId>('A4')
  const [label, setLabel] = useState('')
  const [address, setAddress] = useState(() => window.location.origin)
  const [saveInk, setSaveInk] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const doctors = allDoctors?.filter((doctor) => doctor.active && doctor.bookingMode === 'online') ?? []
  const doctor = doctors.find((item) => item.slug === doctorSlug) ?? doctors[0]
  const speciality = specialities.find((item) => item.slug === specialitySlug) ?? specialities[0]
  const chosen = target === 'doctor' ? doctor : target === 'speciality' ? speciality : null
  const size = paperSizes.find((item) => item.id === sizeId) ?? paperSizes[0]
  const place = placeCode(label)
  const isBooking = target === 'book' || target === 'doctor' || target === 'speciality'
  const checked = checkAddress(address)
  const link = checked.origin && posterLink({ origin: checked.origin, target, choice: chosen?.slug ?? '', lang, place })
  const content = link ? { target, name: chosen?.name ?? null, link, lang, saveInk } : null

  const save = async (kind: 'svg' | 'png') => {
    if (!link) return
    setProblem(null)
    try {
      await downloadCode(link, `kazi-hospital-qr-${[target, chosen?.slug, isBooking && place].filter(Boolean).join('-')}`, kind)
    } catch {
      setProblem('The file could not be made. Check the connection and try again.')
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-start">
      <div className="grid gap-6">
        <div>
          <h1 className="t-2">QR posters</h1>
          <p className="mt-2 max-w-[40em] text-soft">Patients point their phone at the code and the right page opens in their language. Hang one at the gate, in the waiting room and at the lift, and give out cards with prescriptions.</p>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); window.print() }} className="grid gap-4 rounded-md bg-ground p-6 sm:grid-cols-2">
          <Field label="What should the code do?" className={chosen ? '' : 'sm:col-span-2'}>
            {(props) => <select {...props} value={target} onChange={(event) => setTarget(event.target.value as PosterTarget)}>{targets.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>}
          </Field>
          {target === 'doctor' && doctor && <Field label="Doctor">{(props) => <select {...props} value={doctor.slug} onChange={(event) => setDoctorSlug(event.target.value)}>{doctors.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select>}</Field>}
          {target === 'speciality' && speciality && <Field label="Speciality">{(props) => <select {...props} value={speciality.slug} onChange={(event) => setSpecialitySlug(event.target.value)}>{specialities.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select>}</Field>}
          <Field label="Main language" hint="Wall posters repeat the headline in the other three.">
            {(props) => <select {...props} value={lang} onChange={(event) => setLang(event.target.value as Lang)}>{languages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>}
          </Field>
          <Field label="Size">
            {(props) => <select {...props} value={sizeId} onChange={(event) => setSizeId(event.target.value as SizeId)}>{paperSizes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>}
          </Field>
          {isBooking && (
            <Field label="Where will it hang?" optional="optional" hint={label.trim() && place === 'poster' ? 'Please use English letters or numbers.' : `Bookings from it are counted as “${place}”.`} className="sm:col-span-2">
              {(props) => <input {...props} value={label} maxLength={40} placeholder="Main gate" onChange={(event) => setLabel(event.target.value)} autoComplete="off" />}
            </Field>
          )}
          <Field label="Website address" error={checked.problem ? addressProblems[checked.problem] : undefined} hint="A printed code always leads to this address. Print only when it is final." className="sm:col-span-2">
            {(props) => <input {...props} value={address} inputMode="url" onChange={(event) => setAddress(event.target.value)} autoComplete="off" />}
          </Field>
          {sizeId !== 'cards' && <label className="flex items-center gap-3 sm:col-span-2"><input type="checkbox" checked={saveInk} onChange={(event) => setSaveInk(event.target.checked)} className="size-6 accent-[#2b2a29] dark:accent-amber" /> Save ink: white background</label>}
          {problem && <div className="sm:col-span-2"><Notice>{problem}</Notice></div>}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button type="submit" disabled={!link} className="btn btn-amber">Print or save as PDF</button>
            <button type="button" disabled={!link} onClick={() => save('png')} className="btn btn-line">Only the code, PNG</button>
            <button type="button" disabled={!link} onClick={() => save('svg')} className="btn btn-line">Only the code, SVG</button>
          </div>
          <p className="text-soft sm:col-span-2">In the print window choose {size.paper} paper and no margins. Try the code with your own phone before you hang it up.</p>
        </form>
        <PosterCounts />
      </div>
      <div className="lg:sticky lg:top-6">
        {content ? (
          <div data-testid="poster" className="border border-line shadow-[0_18px_40px_-24px_rgb(0_0_0/0.5)]" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
            <PosterSheet size={size} content={content} />
          </div>
        ) : (
          <p className="rounded-md bg-ground p-8 text-lg text-soft">Enter a website address to see the poster.</p>
        )}
      </div>
      {content && (
        <PrintSheet page={`size: ${size.paper} portrait; margin: 0`}>
          <div style={{ width: `${size.width}mm`, height: `${size.height}mm` }}><PosterSheet size={size} content={content} /></div>
        </PrintSheet>
      )}
    </div>
  )
}
