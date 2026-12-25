'use client'

import { DoctorAvatar } from '@/components/doctors/DoctorAvatar'
import { Icon } from '@/components/ui/Icon'
import type { BookingCopy } from '@/content/i18n/booking'
import { specialityName } from '@/content/i18n/specialities'
import type { Lang } from '@/content/i18n/types'
import { useApi } from '@/hooks/useApi'
import type { Directory, Doctor, NextSlot } from '@/lib/api/types'
import { site } from '@/lib/site'
import { addDays, formatDate, formatTime, hospitalNow } from '@/lib/time'

type Props = {
  directory: Directory
  copy: BookingCopy
  lang: Lang
  locale: string
  speciality: string
  onSpeciality: (slug: string) => void
  onPick: (doctor: Doctor) => void
}

export function DoctorStep({ directory, copy, lang, locale, speciality, onSpeciality, onPick }: Props) {
  const { data: next, loading } = useApi<NextSlot[]>('availability/next')
  const soonest = new Map(next?.map((slot) => [slot.doctorSlug, slot]))
  const rank = (doctor: Doctor) => {
    const slot = soonest.get(doctor.slug)
    return slot ? `${slot.date} ${slot.time}` : '9999'
  }
  const doctors = directory.doctors
    .filter((doctor) => !speciality || doctor.specialities.includes(speciality))
    .toSorted((a, b) => rank(a).localeCompare(rank(b)))

  const describe = (slot: NextSlot) => {
    const today = hospitalNow().date
    const day = slot.date === today ? copy.today : slot.date === addDays(today, 1) ? copy.tomorrow : formatDate(slot.date, { weekday: 'short', day: 'numeric', month: 'short' }, locale)
    return { day, time: formatTime(slot.time) }
  }

  return (
    <div>
      <label htmlFor="speciality" className="block text-lg font-semibold">
        {copy.chooseSpeciality}
      </label>
      <select id="speciality" value={speciality} onChange={(event) => onSpeciality(event.target.value)} className="field mt-2 max-w-xl">
        <option value="">{copy.allDoctors}</option>
        {directory.specialities.map((item) => (
          <option key={item.slug} value={item.slug}>
            {specialityName(item.slug, item.name, lang)}
          </option>
        ))}
      </select>

      <ul key={speciality} className="pop mt-6 border-t border-line">
        {doctors.map((doctor) => {
          const slot = soonest.get(doctor.slug)
          const when = slot && describe(slot)
          const body = (
            <>
              <DoctorAvatar name={doctor.name} slug={doctor.slug} photo={doctor.photo} className="size-16" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-semibold leading-tight" dir="ltr">{doctor.name}</span>
                <span className="block text-soft">
                  {lang === 'en' ? doctor.title : specialityName(doctor.specialities[0], doctor.title, lang)}
                </span>
                <span className="num mt-1 block font-semibold sm:hidden">
                  <Earliest when={when} doctor={doctor} copy={copy} loading={loading} />
                </span>
              </span>
              <span className="num hidden text-end font-semibold sm:block">
                <Earliest when={when} doctor={doctor} copy={copy} loading={loading} />
              </span>
            </>
          )
          const rowClass = 'flex w-full items-center gap-4 py-4 text-start transition-colors hover:bg-panel sm:px-3'
          return (
            <li key={doctor.slug} className="border-b border-line">
              {doctor.bookingMode === 'call' ? (
                <a href={site.phone.href} className={rowClass}>{body}</a>
              ) : (
                <button type="button" onClick={() => onPick(doctor)} className={rowClass}>
                  {body}
                  <Icon name="arrow" className="size-5 text-amber-ink rtl:-scale-x-100" />
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Earliest({ when, doctor, copy, loading }: { when: { day: string; time: string } | undefined; doctor: Doctor; copy: BookingCopy; loading: boolean }) {
  if (doctor.bookingMode === 'call') return <span className="text-alert">{copy.callOnly}</span>
  if (when) {
    return (
      <span className="text-go">
        {when.day}, <span dir="ltr">{when.time}</span>
      </span>
    )
  }
  return <span className="font-normal text-soft">{loading ? copy.loading : ''}</span>
}
