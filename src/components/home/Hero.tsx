'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { Icon } from '@/components/ui/Icon'
import { site } from '@/lib/site'
import { HeartCloth } from './cloth/HeartCloth'

type Props = { doctorCount: number; specialityCount: number; children: React.ReactNode }

export function Hero({ doctorCount, specialityCount, children }: Props) {
  const heartRef = useRef<HTMLDivElement>(null)
  return (
    <section className="on-amber relative isolate overflow-hidden bg-amber text-[#2b2a29] dark:bg-ground dark:text-ink">
      <HeartCloth heartRef={heartRef} />
      <div className="wrap relative grid min-h-[min(46rem,calc(100svh-6rem))] content-between gap-8 pb-8 pt-10 lg:grid-cols-[1.25fr_1fr] lg:pt-16">
        <div className="self-center">
          <h1 className="t-hero max-w-[9.5ch]">Healing hands, caring hearts</h1>
          <p className="lead mt-6 max-w-[30em] font-semibold">
            {doctorCount} consultants, {specialityCount} specialities and {site.beds} beds in the middle of Bhiwandi. The door is open all day and all night.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book" className="btn btn-coal dark:bg-amber dark:text-[#2b2a29]">
              <Icon name="calendar" /> Book an appointment
            </Link>
            <a href={site.phone.href} className="btn num bg-white text-[#a32318] hover:bg-[#fff3e0]">
              <Icon name="phone" /> Emergency {site.phone.label}
            </a>
          </div>
        </div>
        <div ref={heartRef} aria-hidden="true" className="mx-auto h-64 w-full max-w-md self-center sm:h-80 lg:h-[26rem]" />
        <div className="lg:col-span-2">{children}</div>
      </div>
    </section>
  )
}
