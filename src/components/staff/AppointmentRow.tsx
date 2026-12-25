'use client'

import { useState } from 'react'
import { languages } from '@/content/i18n/types'
import type { AppointmentStatus, StaffAppointment } from '@/lib/api/types'
import { patientMessage, whatsappLink } from '@/lib/message'
import { formatDate, formatTime } from '@/lib/time'
import { EditPanel } from './EditPanel'
import { MovePanel } from './MovePanel'

export const statusNames: Record<AppointmentStatus, string> = { booked: 'Booked', confirmed: 'Confirmed', completed: 'Seen', no_show: 'Missed', cancelled: 'Cancelled' }
const tones: Record<AppointmentStatus, string> = {
  booked: 'bg-amber text-[#2b2a29]',
  confirmed: 'bg-go-wash text-go',
  completed: 'bg-panel text-ink',
  no_show: 'bg-alert-wash text-alert',
  cancelled: 'bg-panel text-soft line-through',
}
/** What the desk normally does next, most likely first. */
const nextSteps: Record<AppointmentStatus, { to: AppointmentStatus; label: string }[]> = {
  booked: [{ to: 'confirmed', label: 'Confirm' }],
  confirmed: [{ to: 'completed', label: 'Seen' }, { to: 'no_show', label: 'Missed' }],
  completed: [{ to: 'confirmed', label: 'Undo' }],
  no_show: [{ to: 'confirmed', label: 'Undo' }],
  cancelled: [],
}

export function describePatient(row: StaffAppointment): string {
  const language = row.language !== 'en' && languages.find((l) => l.id === row.language)?.label
  return [
    row.age !== null && `${row.age} years`,
    row.gender && row.gender !== 'undisclosed' && row.gender,
    row.visitType === 'new' ? 'first visit' : 'follow-up',
    language && `speaks ${language}`,
  ].filter(Boolean).join(', ')
}

function describeSource({ source, place, arranged }: StaffAppointment): string {
  const names = { web: 'Booked on the website', phone: 'Booked by phone', walk_in: 'Booked at the desk', qr: place ? `Scanned the code “${place}”` : 'Scanned a code' }
  return arranged ? `${names[source]}, outside the published hours` : names[source]
}

type Panel = 'move' | 'edit' | null
type Props = {
  row: StaffAppointment
  showDate: boolean
  /** The front desk may move, correct and cancel; a doctor only marks patients as seen or missed. */
  office: boolean
  onStatus: (row: StaffAppointment, status: AppointmentStatus) => Promise<void>
  onSaved: (message: string) => void
  /** After a failed save the row on screen may be out of date. */
  onFailed: () => void
}

export function AppointmentRow({ row, showDate, office, onStatus, onSaved, onFailed }: Props) {
  const [busy, setBusy] = useState(false)
  const [more, setMore] = useState(false)
  const [panel, setPanel] = useState<Panel>(null)
  const isActive = row.status === 'booked' || row.status === 'confirmed'

  const act = async (to: AppointmentStatus) => {
    if (to === 'cancelled' && !window.confirm(`Cancel the appointment of ${row.patientName}? This cannot be undone.`)) return
    setBusy(true)
    await onStatus(row, to)
    setBusy(false)
  }
  const toggle = () => {
    setMore(!more)
    setPanel(null)
  }
  const saved = (message: string) => {
    setMore(false)
    setPanel(null)
    onSaved(message)
  }

  return (
    <li data-testid="appointment" className={`min-w-0 rounded-md bg-ground p-4 ${row.needsCall ? 'outline-2 outline-alert' : ''}`}>
      <div className="grid gap-x-6 gap-y-3 lg:grid-cols-[7.5rem_1.1fr_1.2fr_21rem] lg:items-center">
        <p className="num font-display text-2xl font-bold leading-none">
          {formatTime(row.time)}
          {showDate && <span className="mt-1 block text-base font-medium">{formatDate(row.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>}
        </p>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold leading-tight">{row.patientName}</p>
          <p className="num"><a href={`tel:+91${row.phone}`} className="link">{row.phone}</a> <span className="ml-2 text-soft">{row.reference}</span></p>
          <p className="text-soft">{describePatient(row)}</p>
        </div>
        <div className="min-w-0">
          <p className="font-semibold leading-tight">{row.doctor.name}</p>
          {row.reason && <p className="break-words text-soft">{row.reason}</p>}
          {row.note && <p className="break-words"><span className="font-semibold">Note:</span> {row.note}</p>}
          {row.needsCall && <p className="font-semibold text-alert">Doctor not available at this time. Call the patient.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <span className={`rounded-sm px-2 py-1 font-semibold leading-none ${tones[row.status]}`}>{statusNames[row.status]}</span>
          {nextSteps[row.status].map((step) => (
            <button key={step.to} type="button" disabled={busy} onClick={() => act(step.to)} className="btn btn-line btn-sm">{step.label}</button>
          ))}
          {office && row.status !== 'cancelled' && <button type="button" aria-expanded={more} onClick={toggle} className="btn btn-line btn-sm">More</button>}
        </div>
      </div>

      {more && row.status !== 'cancelled' && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="text-soft">{describeSource(row)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {isActive && <button type="button" aria-pressed={panel === 'move'} onClick={() => setPanel('move')} className="btn btn-line btn-sm aria-pressed:bg-ink aria-pressed:text-ground">Move</button>}
            <button type="button" aria-pressed={panel === 'edit'} onClick={() => setPanel('edit')} className="btn btn-line btn-sm aria-pressed:bg-ink aria-pressed:text-ground">Correct details</button>
            {isActive && <a href={whatsappLink(row.phone, patientMessage(row, window.location.origin))} target="_blank" rel="noreferrer" className="btn btn-line btn-sm">Write on WhatsApp</a>}
            {isActive && <button type="button" disabled={busy} onClick={() => act('cancelled')} className="btn btn-line btn-sm text-alert">Cancel appointment</button>}
          </div>
          {panel === 'move' && <MovePanel row={row} onSaved={saved} onFailed={onFailed} />}
          {panel === 'edit' && <EditPanel row={row} onSaved={saved} onFailed={onFailed} />}
        </div>
      )}
    </li>
  )
}
