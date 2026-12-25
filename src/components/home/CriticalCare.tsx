import Image from 'next/image'
import Link from 'next/link'
import icu from '@/assets/photos/icu.webp'
import { site } from '@/lib/site'

const BEAT = 'h46l7-9 7 9h12l5 7 9-52 10 70 7-25h14l10-13 11 13h62'
const TRACE = `M0 60${BEAT.repeat(16)}`

export function CriticalCare() {
  return (
    <section aria-labelledby="critical-title" className="overflow-hidden bg-coal text-on-coal">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-80 lg:min-h-[42rem]">
          <Image src={icu} alt="A nurse adjusts the blanket of a patient in an intensive care room at the hospital" fill sizes="(max-width: 64rem) 100vw, 50vw" placeholder="blur" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-16">
          <h2 id="critical-title" className="t-1">When it is serious, someone is beside you</h2>
          <p className="lead mt-6 text-on-coal-soft">
            Our critical care unit watches the sickest patients through every hour of the night, with physicians, surgeons and operation rooms under the same roof.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/20 pt-8">
            <div>
              <dt className="text-on-coal-soft">Beds</dt>
              <dd className="num font-display text-5xl font-bold text-amber">{site.beds}</dd>
            </div>
            <div>
              <dt className="text-on-coal-soft">Hours a day</dt>
              <dd className="num font-display text-5xl font-bold text-amber">24</dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/emergency" className="btn btn-alert">What to do in an emergency</Link>
            <Link href="/specialities/critical-care" className="btn btn-line">About critical care</Link>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="relative h-28 border-t border-white/10 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <svg viewBox="0 0 3200 110" preserveAspectRatio="none" className="ecg-run absolute left-0 top-0 h-full w-[3200px] max-w-none">
          <path d={TRACE} fill="none" stroke="#f2a636" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </div>
    </section>
  )
}
