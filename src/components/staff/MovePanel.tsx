'use client'

import { useState } from 'react'
import { Notice } from '@/components/forms/Field'
import { ApiError, callApi } from '@/lib/api/client'
import type { StaffAppointment } from '@/lib/api/types'
import { formatDate, formatTime } from '@/lib/time'
import { explainStaffError } from './explain'
import { StaffTimePicker, type Moment } from './StaffTimePicker'

type Props = { row: StaffAppointment; onSaved: (message: string) => void; onFailed: () => void }

export function MovePanel({ row, onSaved, onFailed }: Props) {
  const now = `${row.date} ${row.time}`
  const [seen, setSeen] = useState(now)
  const [movedMeanwhile, setMovedMeanwhile] = useState(false)
  const [moment, setMoment] = useState<Moment | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [round, setRound] = useState(0)
  const describe = ({ date, time }: { date: string; time: string }) => `${formatDate(date)}, ${formatTime(time)}`

  // The row refreshes while the desk is on the phone. A choice made for the old time does not count for the new one.
  if (seen !== now) {
    setSeen(now)
    setMovedMeanwhile(true)
    setMoment(null)
    setRound(round + 1)
  }

  const move = async () => {
    if (!moment) return
    setBusy(true)
    setProblem(null)
    try {
      await callApi(`staff/appointments/${row.id}/move`, { method: 'POST', staff: true, body: { ...moment, from: { date: row.date, time: row.time } } })
      onSaved(`${row.patientName} now comes on ${describe(moment)}.`)
    } catch (error) {
      setProblem(explainStaffError(error))
      if (error instanceof ApiError && error.code.startsWith('SLOT_')) {
        setMoment(null)
        setRound(round + 1)
      }
      setBusy(false)
      onFailed()
    }
  }

  return (
    <div className="mt-5 grid gap-5">
      <StaffTimePicker key={round} doctorSlug={row.doctor.slug} value={moment} onPick={setMoment} />
      {movedMeanwhile && <Notice>{`This appointment has just been changed to ${describe(row)}. Choose again if it should still move.`}</Notice>}
      {problem && <Notice>{problem}</Notice>}
      <button type="button" disabled={!moment || busy} onClick={move} className="btn btn-amber justify-self-start">{moment ? `Move to ${describe(moment)}` : 'Choose a new time'}</button>
    </div>
  )
}
