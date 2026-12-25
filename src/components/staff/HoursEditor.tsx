'use client'

import { useState } from 'react'
import { Notice } from '@/components/forms/Field'
import { Icon } from '@/components/ui/Icon'
import { callApi } from '@/lib/api/client'
import type { Session, StaffDoctor, Weekday } from '@/lib/api/types'
import { formatTime, QUARTERS, WEEKDAYS } from '@/lib/time'
import { explainStaffError } from './explain'

/** Returns what is wrong with the hours, or null. The server applies the same rules. */
export function checkSessions(sessions: readonly Session[]): string | null {
  for (const { id, long } of WEEKDAYS) {
    const day = sessions.filter((s) => s.weekday === id).toSorted((a, b) => a.start.localeCompare(b.start))
    if (day.some((s) => s.end <= s.start)) return `${long}: the end must be later than the start.`
    if (day.some((s, i) => i > 0 && s.start < day[i - 1].end)) return `${long}: two sessions overlap.`
  }
  return null
}

export function HoursEditor({ doctor, onSaved }: { doctor: StaffDoctor; onSaved: () => void }) {
  const [sessions, setSessions] = useState<Session[]>(doctor.sessions)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const changed = JSON.stringify(sessions) !== JSON.stringify(doctor.sessions)
  const fault = checkSessions(sessions)

  const replace = (target: Session, next: Partial<Session>) => setSessions(sessions.map((s) => (s === target ? { ...s, ...next } : s)))
  const add = (weekday: Weekday) => setSessions([...sessions, { weekday, start: '10:00', end: '12:00' }])

  const save = async () => {
    setBusy(true)
    setProblem(null)
    try {
      await callApi(`staff/doctors/${doctor.slug}/sessions`, { method: 'PUT', staff: true, body: { sessions } })
      onSaved()
    } catch (error) {
      setProblem(explainStaffError(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-md bg-ground p-6" aria-labelledby="hours-title">
      <h2 id="hours-title" className="t-3">Weekly hours</h2>
      <div className="mt-4 border-t border-line">
        {WEEKDAYS.map((day) => (
          <div key={day.id} className="grid gap-3 border-b border-line py-3 sm:grid-cols-[7rem_1fr_auto] sm:items-start">
            <p className="font-semibold sm:pt-2.5">{day.long}</p>
            <div className="grid gap-2">
              {sessions.filter((s) => s.weekday === day.id).map((session, index) => (
                <div key={index} className="num flex flex-wrap items-center gap-2">
                  <TimeSelect label={`${day.long} from`} value={session.start} onChange={(start) => replace(session, { start })} />
                  to
                  <TimeSelect label={`${day.long} until`} value={session.end} onChange={(end) => replace(session, { end })} />
                  <button type="button" onClick={() => setSessions(sessions.filter((s) => s !== session))} aria-label={`Remove ${day.long} ${formatTime(session.start)}`} className="grid size-11 place-items-center rounded-md text-alert hover:bg-alert-wash"><Icon name="close" /></button>
                </div>
              ))}
              {!sessions.some((s) => s.weekday === day.id) && <p className="text-soft sm:pt-2.5">No clinic</p>}
            </div>
            <button type="button" onClick={() => add(day.id)} className="btn btn-line btn-sm justify-self-start">Add</button>
          </div>
        ))}
      </div>
      {(fault ?? problem) && <div className="mt-4"><Notice>{fault ?? problem}</Notice></div>}
      <p className="mt-4 text-soft">Patients already booked keep their time. Anyone the new hours leave out appears under “needs a call”.</p>
      <button type="button" onClick={save} disabled={!changed || busy || Boolean(fault)} className="btn btn-amber mt-4">{busy ? 'Saving' : 'Save hours'}</button>
    </section>
  )
}

function TimeSelect({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="field min-h-11! w-auto! py-1!">
      {QUARTERS.map((time) => <option key={time} value={time}>{formatTime(time)}</option>)}
    </select>
  )
}
