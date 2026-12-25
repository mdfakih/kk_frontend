import type { StaffAppointment } from '@/lib/api/types'
import { site } from '@/lib/site'
import { formatDate, formatTime } from '@/lib/time'
import { describePatient, statusNames } from './AppointmentRow'
import { PrintSheet } from './PrintSheet'

type Props = { title: string; doctor: string | null; rows: readonly StaffAppointment[]; pages: string | null; showDate: boolean }

/** The list on paper, for the clinic door or when the internet is down. Cancelled rows are left out. */
export function DayList({ title, doctor, rows, pages, showDate }: Props) {
  const cell = 'border-b border-[#bbb] py-1.5 pr-3 align-top'
  return (
    <PrintSheet page="size: A4 portrait; margin: 14mm">
      <div className="text-[10.5pt] leading-snug">
        <h1 className="text-[18pt]">{title}</h1>
        <p className="mb-4 mt-1">{[doctor ?? 'All doctors', site.shortName, pages].filter(Boolean).join(', ')}</p>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>{['Time', 'Patient', 'Phone', ...(doctor ? [] : ['Doctor']), 'Reason and note', 'Status'].map((name) => <th key={name} className="border-b-2 border-[#2b2a29] pb-1 pr-3">{name}</th>)}</tr>
          </thead>
          <tbody>
            {rows.filter((row) => row.status !== 'cancelled').map((row) => (
              <tr key={row.id} className="num break-inside-avoid">
                <td className={`${cell} whitespace-nowrap font-semibold`}>{showDate && `${formatDate(row.date, { day: 'numeric', month: 'short' })}, `}{formatTime(row.time)}</td>
                <td className={cell}><span className="font-semibold">{row.patientName}</span><br />{describePatient(row)}</td>
                <td className={`${cell} whitespace-nowrap`}>{row.phone}</td>
                {!doctor && <td className={cell}>{row.doctor.name}</td>}
                <td className={cell}>{[row.reason, row.note].filter(Boolean).join('. ')}</td>
                <td className={cell}>{statusNames[row.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PrintSheet>
  )
}
