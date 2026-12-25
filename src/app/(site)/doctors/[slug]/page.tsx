import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/chrome/JsonLd'
import { DoctorAvatar } from '@/components/doctors/DoctorAvatar'
import { NextFree } from '@/components/doctors/NextFree'
import { Icon } from '@/components/ui/Icon'
import { getDirectory, getDoctor } from '@/lib/api/directory'
import { site } from '@/lib/site'
import { groupSessions } from '@/lib/time'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const { doctors } = await getDirectory()
  return doctors.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doctor = await getDoctor((await params).slug)
  if (!doctor) return { title: 'Doctor not found' }
  return { title: doctor.name, description: `${doctor.name}, ${doctor.title} at ${site.shortName}, Bhiwandi. Outpatient hours and online booking.` }
}

export default async function DoctorPage({ params }: Props) {
  const { slug } = await params
  const { doctors, specialities } = await getDirectory()
  const doctor = doctors.find((item) => item.slug === slug)
  if (!doctor) notFound()

  const hours = groupSessions(doctor.sessions)
  const colleagues = doctors.filter((other) => other.slug !== slug && other.specialities.some((s) => doctor.specialities.includes(s)))

  return (
    <>
      <section className="on-amber bg-amber text-[#2b2a29]">
        <div className="wrap flex flex-col gap-8 py-12 sm:flex-row sm:items-end lg:gap-12 lg:py-20">
          <DoctorAvatar name={doctor.name} slug={doctor.slug} photo={doctor.photo} className="h-46 w-36 ring-4 ring-white" />
          <div>
            <Link href="/doctors" className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"><Icon name="back" /> All doctors</Link>
            <h1 className="t-1 mt-3">{doctor.name}</h1>
            <p className="mt-3 text-xl leading-snug">{doctor.title}{doctor.role && `. ${doctor.role} of the hospital`}</p>
            <p className="mt-1 text-lg">{doctor.qualifications.join(', ')}</p>
          </div>
        </div>
        <div className="selvedge" aria-hidden="true" />
      </section>

      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20 lg:py-20">
        <div>
          <h2 className="t-2">Sees patients for</h2>
          <ul className="mt-5 border-t border-line">
            {doctor.focus.map((item) => <li key={item} className="border-b border-line py-3 text-xl">{item}</li>)}
          </ul>
          {doctor.background.length > 0 && (
            <>
              <h2 className="t-2 mt-12">Training and experience</h2>
              <ul className="mt-5 grid gap-2 text-lg">{doctor.background.map((item) => <li key={item}>{item}</li>)}</ul>
            </>
          )}
          <p className="mt-10 text-lg">
            Read more about{' '}
            {doctor.specialities.map((item) => (
              <Link key={item} href={`/specialities/${item}`} className="link">{specialities.find((s) => s.slug === item)?.name.toLowerCase()}</Link>
            ))}
            .
          </p>
        </div>
        <aside className="lg:-mt-36">
          <div className="rounded-md bg-ground p-7 shadow-[0_18px_40px_-18px_rgb(43_42_41/0.5)] dark:bg-panel">
            <h2 className="t-3">Outpatient hours</h2>
            {hours.length > 0 ? (
              <>
                <dl className="num mt-4 grid gap-3 text-lg">
                  {hours.map((group) => (
                    <div key={group.days} className="grid grid-cols-[7rem_1fr] gap-3">
                      <dt className="font-semibold">{group.days}</dt>
                      <dd>{group.times.map((time) => <span key={time} className="block">{time}</span>)}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 border-t border-line pt-5">
                  {doctor.bookingMode === 'online' ? <NextFree doctorSlug={doctor.slug} /> : <CallToArrange />}
                </div>
              </>
            ) : (
              <><p className="mt-3 text-lg">Comes to the hospital on call.</p><CallToArrange /></>
            )}
          </div>
          {colleagues.length > 0 && (
            <div className="mt-8 px-1">
              <h2 className="t-3">Also in this speciality</h2>
              <ul className="mt-3 grid gap-2">{colleagues.map((other) => <li key={other.slug}><Link href={`/doctors/${other.slug}`} className="link">{other.name}</Link></li>)}</ul>
            </div>
          )}
        </aside>
      </div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Physician', name: doctor.name, description: doctor.title, url: `${site.url}/doctors/${doctor.slug}`, telephone: '+91-2522-236246', parentOrganization: { '@type': 'Hospital', name: site.name } }} />
    </>
  )
}

function CallToArrange() {
  return <a href={site.phone.href} className="btn btn-coal num mt-4"><Icon name="phone" /> Call {site.phone.label} to arrange</a>
}
