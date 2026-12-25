'use client'

import { useState } from 'react'
import { SlotPicker } from '@/components/booking/SlotPicker'
import { Field } from '@/components/forms/Field'
import { bookingCopy } from '@/content/i18n/booking'
import { useHospitalNow } from '@/hooks/useHospitalNow'
import { addDays, formatTime, QUARTERS } from '@/lib/time'

const DAYS_AHEAD = 90

export type Moment = { date: string; time: string; outsideHours: boolean }
type Props = { doctorSlug: string; value: Moment | null; onPick: (moment: Moment | null) => void }

/** Free times for the desk, or any quarter hour when the doctor has agreed to one. */
export function StaffTimePicker({ doctorSlug, value, onPick }: Props) {
  const now = useHospitalNow()
  const [from, setFrom] = useState('')
  const [other, setOther] = useState(value?.outsideHours ?? false)
  const [draft, setDraft] = useState({ date: '', time: '' })
  if (!now) return null
  const today = now.date
  const last = addDays(today, DAYS_AHEAD)

  const change = (next: Partial<typeof draft>) => {
    const moment = { ...draft, ...next }
    setDraft(moment)
    onPick(moment.date && moment.time ? { ...moment, outsideHours: true } : null)
  }
  const query = new URLSearchParams({ from: from || today, days: '31' })

  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="flex min-h-13 items-center gap-3">
          <input type="checkbox" checked={other} onChange={(event) => { setOther(event.target.checked); setDraft({ date: '', time: '' }); onPick(null) }} className="size-6 accent-[#2b2a29] dark:accent-amber" />
          Outside the published hours, agreed with the doctor
        </label>
        {!other && <Field label="Show from">{(props) => <input {...props} type="date" min={today} max={last} value={from || today} onChange={(event) => setFrom(event.target.value)} />}</Field>}
      </div>
      {other ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Day">{(props) => <input {...props} type="date" min={today} max={last} value={draft.date} onChange={(event) => change({ date: event.target.value })} />}</Field>
          <Field label="Time">
            {(props) => (
              <select {...props} value={draft.time} onChange={(event) => change({ time: event.target.value })}>
                <option value="" />
                {QUARTERS.map((time) => <option key={time} value={time}>{formatTime(time)}</option>)}
              </select>
            )}
          </Field>
        </div>
      ) : (
        <SlotPicker key={`${doctorSlug}#${from}`} staff path={`staff/doctors/${doctorSlug}/availability?${query}`} copy={bookingCopy.en} locale="en-IN" value={value} onPick={(date, time) => onPick({ date, time, outsideHours: false })} />
      )}
    </div>
  )
}
