'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useHospitalNow } from '@/hooks/useHospitalNow'
import type { Doctor, Session, Weekday } from '@/lib/api/types'
import { formatTime, toMinutes, WEEKDAYS } from '@/lib/time'

const FROM = 9 * 60
const TO = 23 * 60
const LABEL_FITS = 150 // minutes
const HOURS = [9, 11, 13, 15, 17, 19, 21, 23]
const at = (minutes: number) => ((minutes - FROM) / (TO - FROM)) * 100

type Row = { doctor: Doctor; sessions: Session[] }

function rowsFor(doctors: Doctor[], day: Weekday): Row[] {
  return doctors
    .map((doctor) => ({ doctor, sessions: doctor.sessions.filter((session) => session.weekday === day) }))
    .filter((row) => row.sessions.length > 0)
    .sort((a, b) => a.sessions[0].start.localeCompare(b.sessions[0].start))
}

/** A day of the outpatient clinic, one thread per doctor. */
export function WeekTimetable({ doctors }: { doctors: Doctor[] }) {
  const now = useHospitalNow()
  const [picked, setPicked] = useState<Weekday | null>(null)
  const day = picked ?? now?.weekday ?? 1
  const rows = rowsFor(doctors, day)
  const isToday = now?.weekday === day
  const nowInRange = isToday && now.minutes >= FROM && now.minutes <= TO
  const sitting = isToday
    ? rows.filter(({ sessions }) => sessions.some((s) => toMinutes(s.start) <= now.minutes && now.minutes < toMinutes(s.end)))
    : []

  return (
    <div>
      <div role="group" aria-label="Day of the week" className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {WEEKDAYS.map(({ id, short, long }) => (
          <button key={id} type="button" onClick={() => setPicked(id)} aria-pressed={id === day} aria-label={long} className="min-h-12 rounded-md border border-line font-display text-[1.02rem] sm:text-lg font-semibold transition-colors hover:border-ink aria-pressed:border-amber aria-pressed:bg-amber aria-pressed:text-[#2b2a29]">
            {short}
          </button>
        ))}
      </div>

      <p className="mt-5 min-h-7 text-soft" aria-live="polite">
        {isToday && (
          <>
            It is {formatTime(now.minutes)} in Bhiwandi.{' '}
            {sitting.length > 0 ? `Clinic hours now: ${sitting.map((row) => row.doctor.name).join(', ')}.` : 'No outpatient clinic at this moment. Emergency is open.'}
          </>
        )}
      </p>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-md bg-panel p-8 text-lg">No regular outpatient clinics on Sunday. Emergency stays open all day and night.</p>
      ) : (
        <div className="relative mt-4">
          <div aria-hidden="true" className="ml-72 hidden h-7 lg:block">
            <div className="relative">
              {HOURS.map((hour) => (
                <span key={hour} className="num absolute -translate-x-1/2 whitespace-nowrap text-[0.95rem] text-soft" style={{ left: `${at(hour * 60)}%` }}>
                  {formatTime(hour * 60).replace(':00', '')}
                </span>
              ))}
            </div>
          </div>
          <ul key={day} className="border-t border-line">
            {rows.map(({ doctor, sessions }, index) => (
              <li key={doctor.slug} className="border-b border-line">
                <Link href={`/book?doctor=${doctor.slug}`} className="group grid gap-x-4 gap-y-2 py-3 lg:grid-cols-[17rem_1fr] lg:items-center">
                  <span>
                    <span className="block font-display text-lg font-semibold leading-tight group-hover:underline">{doctor.name}</span>
                    <span className="num text-soft lg:hidden">{sessions.map((s) => `${formatTime(s.start)} to ${formatTime(s.end)}`).join(', ')}</span>
                    <span className="hidden truncate text-[0.95rem] text-soft lg:block">{doctor.title}</span>
                  </span>
                  <span className="relative block h-3 lg:h-9">
                    <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
                    {sessions.map((session) => {
                      const start = toMinutes(session.start)
                      const end = toMinutes(session.end)
                      // Short sessions carry their label beside the bar, on whichever side has room.
                      const place = end - start >= LABEL_FITS ? 'left-2.5' : end > 20 * 60 ? 'right-full mr-2.5' : 'left-full ml-2.5'
                      return (
                        <span
                          key={session.start}
                          className="absolute inset-y-0 text-ink"
                          style={{ left: `${at(start)}%`, width: `${at(end) - at(start)}%` }}
                        >
                          <span
                            className="weave-in absolute inset-0 rounded-sm bg-amber transition-colors group-hover:bg-amber-press"
                            style={{ animationDelay: `${index * 35}ms` }}
                          />
                          <span className={`num absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap text-[0.95rem] font-semibold lg:block ${place} ${end - start >= LABEL_FITS ? 'text-[#2b2a29]' : 'bg-ground px-1'}`}>
                            {formatTime(start)} to {formatTime(end)}
                          </span>
                        </span>
                      )
                    })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {nowInRange && (
            <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-72 right-0 top-7 hidden lg:block">
              <div className="absolute inset-y-0 w-0.5 bg-alert" style={{ left: `${at(now.minutes)}%` }} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
