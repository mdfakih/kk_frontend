'use client'

import { useState } from 'react'
import { Field, Notice } from '@/components/forms/Field'
import { bookingCopy } from '@/content/i18n/booking'
import { useLeave } from '@/hooks/useLeave'
import { callApi, ApiError } from '@/lib/api/client'
import type { Appointment, AppointmentStatus } from '@/lib/api/types'
import { site } from '@/lib/site'
import { formatDate, formatTime } from '@/lib/time'
import { onlineTimes, SlotPicker } from './SlotPicker'

const statusText: Record<AppointmentStatus, string> = {
  booked: 'Booked',
  confirmed: 'Confirmed by the hospital',
  completed: 'Visit completed',
  cancelled: 'Cancelled',
  no_show: 'Missed',
}

function explain(error: unknown): string {
  const text = bookingCopy.en.errors
  if (!(error instanceof ApiError)) return text.other
  if (error.code === 'NOT_FOUND' || error.code === 'VALIDATION') return 'No booking matches that reference and mobile number. Please check both.'
  if (error.code === 'NOT_CHANGEABLE') return 'This booking can no longer be changed online. Please call us.'
  if (error.code === 'NETWORK') return 'We could not reach the booking system. Try again, or call us.'
  return (text as Record<string, string>)[error.code] ?? text.other
}

type Keys = { reference: string; phone: string }
const ask = async (path: string, keys: Keys, extra: Record<string, string> = {}) => {
  const body = { reference: keys.reference.trim().toUpperCase(), phone: keys.phone, ...extra }
  return (await callApi<Appointment>(`appointments/${path}`, { method: 'POST', body })).data
}

export function ManageBooking() {
  const [round, setRound] = useState(0)
  const startOver = () => setRound((n) => n + 1)
  // Somebody else may be next at this phone, and the booking may change meanwhile.
  useLeave(startOver)
  return <Manage key={round} onStartOver={startOver} />
}

function Manage({ onStartOver }: { onStartOver: () => void }) {
  const [keys, setKeys] = useState<Keys>({ reference: '', phone: '' })
  const [booking, setBooking] = useState<Appointment | null>(null)
  const [mode, setMode] = useState<'view' | 'move' | 'cancel'>('view')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [pickerRound, setPickerRound] = useState(0)

  /** A lost answer does not say whether the change was made, so look at the booking itself. */
  const showCurrent = async () => {
    const fresh = await ask('lookup', keys).catch(() => null)
    if (!fresh) return setProblem('We could not confirm the change. Find your booking again in a minute, or call us.')
    setBooking(fresh)
    setMode('view')
    setProblem('The connection broke for a moment. This is your booking as it stands now.')
  }

  const send = async (path: string, extra: Record<string, string>, success: string | null) => {
    setBusy(true)
    setProblem(null)
    setDone(null)
    try {
      setBooking(await ask(path, keys, extra))
      setMode('view')
      setDone(success)
    } catch (error) {
      if (booking && error instanceof ApiError && error.code === 'NETWORK') await showCurrent()
      else setProblem(explain(error))
      setPickerRound((round) => round + 1)
    } finally {
      setBusy(false)
    }
  }

  if (!booking) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void send('lookup', {}, null)
        }}
        className="grid max-w-xl gap-5"
      >
        <Field label="Reference" hint="It looks like KK-7F3Q9M">
          {(props) => <input {...props} required value={keys.reference} onChange={(event) => setKeys({ ...keys, reference: event.target.value })} autoComplete="off" autoCapitalize="characters" className="field num uppercase" />}
        </Field>
        <Field label="Mobile number used for the booking">
          {(props) => <input {...props} required type="tel" value={keys.phone} onChange={(event) => setKeys({ ...keys, phone: event.target.value })} autoComplete="tel-national" />}
        </Field>
        {problem && <Notice>{problem}</Notice>}
        <button type="submit" disabled={busy} className="btn btn-amber sm:justify-self-start sm:px-10">{busy ? 'Looking' : 'Find my booking'}</button>
        <p className="text-soft">
          Lost the reference? Call <a href={site.phone.href} className="link num">{site.phone.label}</a>.
        </p>
      </form>
    )
  }

  return (
    <div className="pop max-w-3xl" aria-live="polite">
      {done && <p className="mb-5 rounded-md bg-go-wash px-4 py-3 font-semibold text-go">{done}</p>}
      {booking.needsCall && (
        <div className="mb-5">
          <Notice>The doctor’s hours have changed since you booked. Please call {site.phone.label} before you come, or choose another time here.</Notice>
        </div>
      )}
      <div className={`rounded-md p-7 ${booking.status === 'cancelled' ? 'bg-panel' : 'on-amber bg-amber text-[#2b2a29]'}`}>
        <p className="font-semibold" data-testid="status">{statusText[booking.status]}</p>
        <p className={`num t-2 mt-2 font-display font-bold leading-tight ${booking.status === 'cancelled' ? 'line-through' : ''}`}>
          {formatDate(booking.date)}, {formatTime(booking.time)}
        </p>
        <p className="mt-2 text-lg">{booking.doctor.name}, {booking.doctor.title}</p>
        <p className="mt-1 text-lg">For {booking.patientName}. Reference <span className="num font-semibold">{booking.reference}</span></p>
      </div>

      {problem && <div className="mt-5"><Notice>{problem}</Notice></div>}

      {mode === 'view' && (
        <div className="mt-6 flex flex-wrap gap-3">
          {booking.canChange && (
            <>
              <button type="button" onClick={() => setMode('move')} className="btn btn-coal dark:bg-amber dark:text-[#2b2a29]">Choose another time</button>
              <button type="button" onClick={() => setMode('cancel')} className="btn btn-line">Cancel this booking</button>
            </>
          )}
          <button type="button" onClick={onStartOver} className="btn btn-line">Find another booking</button>
        </div>
      )}
      {mode === 'cancel' && (
        <div className="mt-6 rounded-md border border-line p-6">
          <p className="t-3 font-display font-semibold">Cancel this appointment?</p>
          <p className="mt-1 text-soft">The time will be offered to someone else.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" disabled={busy} onClick={() => send('cancel', {}, 'Your appointment is cancelled.')} className="btn btn-alert">{busy ? 'Cancelling' : 'Yes, cancel it'}</button>
            <button type="button" onClick={() => setMode('view')} className="btn btn-line">Keep it</button>
          </div>
        </div>
      )}
      {mode === 'move' && (
        <div className="mt-8" aria-busy={busy}>
          <h2 className="t-3 mb-4">Choose a new day and time</h2>
          <SlotPicker key={pickerRound} notOnline={`This doctor takes no online bookings now. Your present booking has not changed. Please call ${site.phone.label}.`} path={onlineTimes(booking.doctor.slug)} copy={bookingCopy.en} locale="en-IN" value={null} onPick={(date, time) => !busy && send('reschedule', { date, time }, 'Your appointment has been moved.')} />
          <button type="button" onClick={() => setMode('view')} className="btn btn-line mt-6">Keep the old time</button>
        </div>
      )}
    </div>
  )
}
