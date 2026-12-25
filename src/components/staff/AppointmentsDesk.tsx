'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Notice } from '@/components/forms/Field'
import { Icon } from '@/components/ui/Icon'
import { useApi } from '@/hooks/useApi'
import { useHospitalNow } from '@/hooks/useHospitalNow'
import { callApi } from '@/lib/api/client'
import type { AppointmentStatus, StaffAppointment, StaffDoctor, StaffSummary } from '@/lib/api/types'
import { formatDate, relativeDay } from '@/lib/time'
import { AppointmentRow } from './AppointmentRow'
import { DayList } from './DayList'
import { explainStaffError } from './explain'
import { useStaffUser } from './StaffUserContext'

const REFRESH_MS = 60_000
const PAGE_SIZE = 100

type Filters = { date: string; doctor: string; status: string; q: string; needsCall: boolean }

function toQuery(filters: Filters, page: number): string {
  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
  // A search or the call list looks at every day, not only the chosen one.
  if (filters.date && !filters.q && !filters.needsCall) {
    query.set('from', filters.date)
    query.set('to', filters.date)
  }
  if (filters.doctor) query.set('doctor', filters.doctor)
  if (filters.status) query.set('status', filters.status)
  if (filters.q) query.set('q', filters.q)
  if (filters.needsCall) query.set('needsCall', 'true')
  return query.toString()
}

export function AppointmentsDesk() {
  const user = useStaffUser()
  const office = user.role !== 'doctor'
  const now = useHospitalNow()
  const [picked, setPicked] = useState<string | null>(null)
  const [doctor, setDoctor] = useState('')
  const [status, setStatus] = useState('')
  const [typed, setTyped] = useState('')
  const [q, setQ] = useState('')
  const [needsCall, setNeedsCall] = useState(false)
  const [page, setPage] = useState(1)
  const [problem, setProblem] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(typed.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [typed])

  const date = picked ?? now?.date ?? ''
  const summary = useApi<StaffSummary>('staff/summary', { staff: true })
  const doctors = useApi<StaffDoctor[]>(office ? 'staff/doctors' : null, { staff: true })
  const list = useApi<StaffAppointment[]>(date ? `staff/appointments?${toQuery({ date, doctor, status, q, needsCall }, page)}` : null, { staff: true })

  const { reload: reloadList } = list
  const { reload: reloadSummary } = summary
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return
      reloadList()
      reloadSummary()
    }, REFRESH_MS)
    return () => clearInterval(timer)
  }, [reloadList, reloadSummary])

  const refresh = (message: string) => {
    setProblem(null)
    setSaved(message)
    reloadList()
    reloadSummary()
  }
  const change = async (row: StaffAppointment, next: AppointmentStatus) => {
    setProblem(null)
    setSaved(null)
    try {
      await callApi(`staff/appointments/${row.id}`, { method: 'PATCH', staff: true, body: { status: next, was: row.status, date: row.date, time: row.time } })
    } catch (error) {
      setProblem(explainStaffError(error))
    }
    reloadList()
    reloadSummary()
  }

  const total = list.meta?.total ?? 0
  // Handling rows can empty the last page; step back instead of showing nothing.
  if (list.data?.length === 0 && page > 1) setPage(page - 1)
  const acrossDays = needsCall || Boolean(q)
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const shownDoctor = office ? (doctors.data?.find((item) => item.slug === doctor)?.name ?? null) : (user.doctor?.name ?? user.name)
  const heading = needsCall ? 'Patients to call' : q ? 'Search results' : now && date ? relativeDay(date, now.date) : ''

  return (
    <div>
      <div role="group" aria-label="Day" className="-mx-1 flex gap-2 overflow-x-auto p-1 sm:grid sm:grid-cols-7">
        {(summary.data?.next7Days ?? []).map((day) => (
          <button key={day.date} type="button" onClick={() => { setPicked(day.date); setNeedsCall(false); setTyped(''); setPage(1) }} aria-pressed={day.date === date && !needsCall && !q} className="min-w-26 shrink-0 rounded-md border border-line bg-ground p-3 text-left transition-colors hover:border-ink aria-pressed:border-amber aria-pressed:bg-amber aria-pressed:text-[#2b2a29]">
            <span className="block leading-tight">{formatDate(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            <span className="num block font-display text-3xl font-bold leading-tight">{day.count}</span>
          </button>
        ))}
      </div>

      {(needsCall || Boolean(summary.data?.needsCall)) && (
        <button type="button" onClick={() => { setNeedsCall(!needsCall); setPage(1) }} aria-pressed={needsCall} className="mt-4 w-full rounded-md bg-alert-wash px-4 py-3 text-left font-semibold text-alert">
          {summary.data?.needsCall ? `${summary.data.needsCall} ${summary.data.needsCall === 1 ? 'patient needs' : 'patients need'} a call, because ${office ? 'the doctor’s' : 'your'} hours or leave changed after they booked.` : 'Nobody is left to call.'} {needsCall ? 'Back to the day' : 'Show them'}
        </button>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <input type="search" aria-label="Search by name, phone or reference" placeholder="Name, phone or reference" value={typed} onChange={(event) => setTyped(event.target.value)} className="field" />
        <input type="date" aria-label="Date" value={date} onChange={(event) => { setPicked(event.target.value || null); setNeedsCall(false); setTyped(''); setPage(1) }} className="field" />
        {office && <select aria-label="Doctor" value={doctor} onChange={(event) => { setDoctor(event.target.value); setPage(1) }} className="field">
          <option value="">All doctors</option>
          {doctors.data?.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>}
        <select aria-label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }} className="field">
          <option value="">Any status</option>
          <option value="booked">Booked</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Seen</option>
          <option value="no_show">Missed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="t-2 first-letter:uppercase">{heading}</h1>
          <p className="num text-soft" aria-live="polite">{list.data ? `${total} ${total === 1 ? 'appointment' : 'appointments'}` : 'Loading'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={!list.data?.length} onClick={() => window.print()} className="btn btn-line">Print this list</button>
          {office && <Link href="/staff/new" className="btn btn-amber"><Icon name="calendar" /> New appointment</Link>}
        </div>
      </div>
      {saved && <p role="status" className="mt-4 rounded-md bg-go-wash px-4 py-3 font-semibold text-go">{saved}</p>}
      {(problem || list.error) && <div className="mt-4"><Notice>{problem ?? explainStaffError(list.error)}</Notice></div>}

      <ul className="mt-4 grid gap-2">
        {list.data?.map((row) => <AppointmentRow key={row.id} row={row} showDate={acrossDays} office={office} onStatus={change} onSaved={refresh} onFailed={reloadList} />)}
      </ul>
      {list.data?.length === 0 && <p className="rounded-md bg-ground p-8 text-lg text-soft">No appointments here.</p>}
      {total > PAGE_SIZE && (
        <div className="mt-6 flex items-center gap-4">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-line btn-sm">Earlier</button>
          <span className="num">Page {page} of {lastPage}</span>
          <button type="button" disabled={page >= lastPage} onClick={() => setPage(page + 1)} className="btn btn-line btn-sm">Later</button>
        </div>
      )}
      {list.data && now && <DayList title={acrossDays ? heading : formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} doctor={shownDoctor} rows={list.data} pages={lastPage > 1 ? `page ${page} of ${lastPage}` : null} showDate={acrossDays} />}
    </div>
  )
}
