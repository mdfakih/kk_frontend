import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import dental from '@/assets/photos/dental.webp'
import icu from '@/assets/photos/icu.webp'
import { ClosingBand } from '@/components/chrome/ClosingBand'
import { DoctorAvatar } from '@/components/doctors/DoctorAvatar'
import { Icon } from '@/components/ui/Icon'
import { SpecialityIcon } from '@/components/ui/SpecialityIcon'
import { copyFor } from '@/content/specialities'
import { getDirectory } from '@/lib/api/directory'
import { site } from '@/lib/site'
import { groupSessions } from '@/lib/time'

type Props = { params: Promise<{ slug: string }> }

/** Real photographs, only where the hospital has one of that department. */
const photos: Record<string, { image: typeof icu; alt: string }> = {
  'critical-care': { image: icu, alt: 'A nurse with a patient in the hospital’s intensive care room' },
  dental: { image: dental, alt: 'Two dentists treating patients in the hospital’s dental clinic' },
}

const urgent: Record<string, string> = {
  cardiology: 'Chest pain now, or breathlessness at rest',
  neurology: 'Sudden weakness on one side, a drooping face, or a fit that does not stop',
  neurosurgery: 'A head injury with vomiting, drowsiness or a fit',
  orthopaedics: 'A bone that looks out of shape, or a wound over a fracture',
  'general-surgery': 'Sudden severe pain in the abdomen, or vomiting blood',
  'vascular-surgery': 'A cold, pale, painful leg, or a foot wound turning black',
  'critical-care': 'Trouble breathing, confusion or very high fever',
  nephrology: 'No urine for a day, or breathlessness with swelling',
}

export async function generateStaticParams() {
  const { specialities } = await getDirectory()
  return specialities.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const speciality = (await getDirectory()).specialities.find((item) => item.slug === slug)
  return { title: speciality?.name ?? 'Speciality not found', description: copyFor(slug)?.line }
}

export default async function SpecialityPage({ params }: Props) {
  const { slug } = await params
  const { specialities, doctors } = await getDirectory()
  const speciality = specialities.find((item) => item.slug === slug)
  const copy = copyFor(slug)
  if (!speciality || !copy) notFound()
  const team = doctors.filter((doctor) => doctor.specialities.includes(slug))
  const photo = photos[slug]

  return (
    <>
      <section className="on-amber overflow-hidden bg-amber text-[#2b2a29]">
        <div className="wrap relative py-12 lg:py-24">
          <SpecialityIcon slug={slug} className="pointer-events-none absolute -right-10 top-1/2 hidden size-104 -translate-y-1/2 opacity-25 md:block" />
          <Link href="/specialities" className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"><Icon name="back" /> All specialities</Link>
          <h1 className="t-1 mt-4 max-w-[14ch]">{speciality.name}</h1>
          <p className="lead relative mt-6">{copy.intro}</p>
          <Link href={`/book?speciality=${slug}`} className="btn btn-coal relative mt-8">Book an appointment</Link>
        </div>
        <div className="selvedge" aria-hidden="true" />
      </section>

      <div className="wrap grid gap-14 py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-20 lg:py-24">
        <div>
          <h2 className="t-2">People come to us for</h2>
          <ul className="mt-6 border-t border-line">
            {copy.seesFor.map((item) => <li key={item} className="border-b border-line py-3.5 text-xl leading-snug">{item}</li>)}
          </ul>
          {photo && <Image src={photo.image} alt={photo.alt} placeholder="blur" sizes="(max-width: 64rem) 100vw, 45rem" className="mt-10 rounded-md" />}
        </div>
        <div className="grid content-start gap-10">
          {urgent[slug] && (
            <div className="rounded-md bg-alert-wash p-6">
              <h2 className="t-3 text-alert">Do not book, come now</h2>
              <p className="mt-2 text-lg">{urgent[slug]}.</p>
              <a href={site.phone.href} className="btn btn-alert num mt-5"><Icon name="phone" /> {site.phone.label}</a>
            </div>
          )}
          <div>
            <h2 className="t-3">Bring with you</h2>
            <ul className="mt-3 grid gap-2">
              {copy.bring.map((item) => <li key={item} className="flex gap-3"><Icon name="check" className="mt-1 size-5 text-go" />{item}</li>)}
            </ul>
          </div>
        </div>
      </div>

      <section className="bg-panel">
        <div className="wrap band">
          <h2 className="t-2">{team.length === 1 ? 'Your doctor' : 'Your doctors'}</h2>
          <ul className="mt-8 grid gap-8 lg:grid-cols-2">
            {team.map((doctor) => (
              <li key={doctor.slug} className="flex gap-5">
                <DoctorAvatar name={doctor.name} slug={doctor.slug} photo={doctor.photo} className="h-32 w-25" />
                <div>
                  <h3 className="t-3"><Link href={`/doctors/${doctor.slug}`} className="hover:underline">{doctor.name}</Link></h3>
                  <p className="text-soft">{doctor.qualifications.join(', ')}</p>
                  <p className="num mt-1">{groupSessions(doctor.sessions).map((group) => `${group.days}, ${group.times.join(' and ')}`).join('; ') || 'On call, by phone'}</p>
                  {doctor.bookingMode === 'online' ? <Link href={`/book?doctor=${doctor.slug}`} className="link mt-2 inline-block">See free times</Link> : <a href={site.phone.href} className="link num mt-2 inline-block">Call {site.phone.label}</a>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ClosingBand />
    </>
  )
}
