'use client'

import { useState } from 'react'
import { Notice } from '@/components/forms/Field'
import { Stars } from '@/components/ui/Stars'
import { useApi } from '@/hooks/useApi'
import { callApi } from '@/lib/api/client'
import type { InboxRow, InboxType, StaffSummary } from '@/lib/api/types'
import { explainStaffError } from './explain'

const PAGE_SIZE = 25
const kinds = [
  { id: 'enquiry', label: 'Enquiries', count: 'enquiries' },
  { id: 'application', label: 'Job applications', count: 'applications' },
  { id: 'feedback', label: 'Feedback', count: 'feedback' },
] as const

const choices: Record<InboxType, { value: string; label: string }[]> = {
  enquiry: [{ value: 'new', label: 'New' }, { value: 'in_progress', label: 'In progress' }, { value: 'closed', label: 'Closed' }],
  application: [{ value: 'new', label: 'New' }, { value: 'in_progress', label: 'In progress' }, { value: 'closed', label: 'Closed' }],
  feedback: [{ value: 'new', label: 'New' }, { value: 'approved', label: 'Show on website' }, { value: 'hidden', label: 'Keep private' }],
}
const topicNames: Record<string, string> = { general: 'General question', callback: 'Call back', insurance: 'Insurance', records: 'Records', 'health-check': 'Health check' }

const received = (iso: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(iso))

export function MessagesDesk() {
  const [type, setType] = useState<InboxType>('enquiry')
  const [page, setPage] = useState(1)
  const [problem, setProblem] = useState<string | null>(null)
  const summary = useApi<StaffSummary>('staff/summary', { staff: true })
  const { data: rows, meta, error, reload } = useApi<InboxRow[]>(`staff/inbox?type=${type}&page=${page}&limit=${PAGE_SIZE}`, { staff: true })

  // Rows can move off the last page; step back instead of showing nothing.
  if (rows?.length === 0 && page > 1) setPage(page - 1)

  const setStatus = async (row: InboxRow, status: string) => {
    setProblem(null)
    try {
      await callApi(`staff/inbox/${type}/${row.id}`, { method: 'PATCH', staff: true, body: { status } })
    } catch (caught) {
      setProblem(explainStaffError(caught))
    }
    reload()
    summary.reload()
  }

  return (
    <div>
      <div role="group" aria-label="Kind of message" className="flex flex-wrap gap-2">
        {kinds.map((kind) => (
          <button key={kind.id} type="button" onClick={() => { setType(kind.id); setPage(1) }} aria-pressed={kind.id === type} className="min-h-12 rounded-md border border-line bg-ground px-4 font-display text-lg font-medium hover:border-ink aria-pressed:border-amber aria-pressed:bg-amber aria-pressed:text-[#2b2a29]">
            {kind.label} <span className="num font-bold">{summary.data?.newMessages[kind.count] ?? ''}</span>
          </button>
        ))}
      </div>
      {(problem || error) && <div className="mt-4"><Notice>{problem ?? explainStaffError(error)}</Notice></div>}
      <ul className="mt-6 grid gap-2">
        {rows?.map((row) => (
          <li key={row.id} data-testid="message" className="grid gap-4 rounded-md bg-ground p-5 lg:grid-cols-[1fr_12rem]">
            <div className="min-w-0">
              <p className="text-lg font-semibold">{row.name} <span className="ml-2 text-base font-normal text-soft">{received(row.createdAt)}</span></p>
              <p className="flex flex-wrap gap-x-4">
                {row.phone && <a href={`tel:+91${row.phone}`} className="link num">{row.phone}</a>}
                {row.email && <a href={`mailto:${row.email}`} className="link break-all">{row.email}</a>}
              </p>
              {row.rating && <div className="mt-2"><Stars value={row.rating} /></div>}
              <p className="mt-1 text-soft">
                {[row.topic && (topicNames[row.topic] ?? row.topic), row.department, row.qualification, row.experienceYears !== undefined && `${row.experienceYears} years of experience`].filter(Boolean).join(', ')}
              </p>
              {row.message && <p className="mt-2 whitespace-pre-line break-words">{row.message}</p>}
              {type === 'feedback' && !row.mayPublish && <p className="mt-2 text-soft">The patient did not allow this to be published.</p>}
            </div>
            <select aria-label={`Status of the message from ${row.name}`} value={row.status} onChange={(event) => setStatus(row, event.target.value)} className="field self-start">
              {choices[type].filter((choice) => type !== 'feedback' || row.mayPublish || choice.value !== 'approved').map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
            </select>
          </li>
        ))}
      </ul>
      {rows?.length === 0 && <p className="mt-6 rounded-md bg-ground p-8 text-lg text-soft">Nothing here yet.</p>}
      {(meta?.total ?? 0) > PAGE_SIZE && (
        <div className="mt-6 flex items-center gap-4">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-line btn-sm">Newer</button>
          <button type="button" disabled={page * PAGE_SIZE >= (meta?.total ?? 0)} onClick={() => setPage(page + 1)} className="btn btn-line btn-sm">Older</button>
        </div>
      )}
    </div>
  )
}
