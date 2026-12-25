'use client'

import { useState } from 'react'
import { Notice } from '@/components/forms/Field'
import type { BookingCopy } from '@/content/i18n/booking'
import { useApi } from '@/hooks/useApi'
import type { DayAvailability, Slot } from '@/lib/api/types'
import { addDays, formatDate, formatTime, hospitalNow, toMinutes } from '@/lib/time'

const PARTS = [
  { id: 'morning', until: 12 * 60 },
  { id: 'afternoon', until: 17 * 60 },
  { id: 'evening', until: 20 * 60 },
  { id: 'night', until: 24 * 60 },
] as const

type Props = {
  /** The endpoint with the days to choose from. */
  path: string
  staff?: boolean
  copy: BookingCopy
  locale: string
  value: { date: string; time: string } | null
  onPick: (date: string, time: string) => void
  startDate?: string | null
  /** Shown when this doctor takes no online bookings any more. */
  notOnline?: string
}

export const onlineTimes = (doctorSlug: string): string => `doctors/${doctorSlug}/availability?days=31`

/** Days of the next month, then the free times of the chosen day. */
export function SlotPicker({ path, staff = false, copy, locale, value, onPick, startDate = null, notOnline }: Props) {
  const { data: days, error, loading, reload } = useApi<DayAvailability[]>(path, { staff })
  const [pickedDate, setPickedDate] = useState<string | null>(value?.date ?? startDate)

  if (error && !days) {
    if (error.code === 'NOT_FOUND') return <Notice>{notOnline ?? copy.noneFree}</Notice>
    return (
      <div className="grid justify-items-start gap-4">
        <Notice>{copy.timesFailed}</Notice>
        <button type="button" onClick={reload} className="btn btn-line">{copy.tryAgain}</button>
      </div>
    )
  }
  if (!days) return <SlotSkeleton label={loading ? copy.loading : ''} />

  const usable = days.filter((day) => day.status !== 'closed')
  const day = usable.find((d) => d.date === pickedDate) ?? usable.find((d) => d.status === 'open')
  if (!day) return <p className="rounded-md bg-panel p-6 text-lg">{copy.noneFree}</p>

  const today = hospitalNow().date
  const dayName = (date: string) => {
    if (date === today) return copy.today
    if (date === addDays(today, 1)) return copy.tomorrow
    return formatDate(date, { weekday: 'short' }, locale)
  }

  return (
    <div className="min-w-0">
      <div role="group" aria-label={copy.chooseTime} className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-3 pt-1">
        {usable.map((d) => (
          <button
            key={d.date}
            type="button"
            disabled={d.status !== 'open'}
            onClick={() => setPickedDate(d.date)}
            aria-pressed={d.date === day.date}
            className="min-w-24 shrink-0 snap-start rounded-md border border-line px-3 py-2.5 text-center leading-tight transition-colors enabled:hover:border-ink disabled:cursor-not-allowed disabled:text-soft disabled:opacity-60 aria-pressed:border-amber aria-pressed:bg-amber aria-pressed:text-[#2b2a29]"
          >
            <span className="block">{dayName(d.date)}</span>
            <span className="num mt-0.5 block text-xl font-bold">{formatDate(d.date, { day: 'numeric', month: 'short' }, locale)}</span>
            {d.status !== 'open' && <span className="block text-[0.95rem]">{copy.dayStatus[d.status as 'full' | 'leave']}</span>}
          </button>
        ))}
      </div>
      <div key={day.date} className="pop mt-5 grid gap-6">
        {PARTS.map((part, index) => {
          const from = index === 0 ? 0 : PARTS[index - 1].until
          const slots = day.slots.filter((slot) => toMinutes(slot.time) >= from && toMinutes(slot.time) < part.until)
          if (slots.length === 0) return null
          return (
            <fieldset key={part.id}>
              <legend className="mb-2 text-lg font-semibold">{copy.parts[part.id]}</legend>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(6.4rem,1fr))] gap-2">
                {slots.map((slot) => (
                  <SlotButton key={slot.time} slot={slot} active={value?.date === day.date && value.time === slot.time} onPick={() => onPick(day.date, slot.time)} />
                ))}
              </div>
            </fieldset>
          )
        })}
      </div>
    </div>
  )
}

function SlotButton({ slot, active, onPick }: { slot: Slot; active: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      dir="ltr"
      disabled={!slot.available}
      onClick={onPick}
      aria-pressed={active}
      className="num min-h-12 rounded-md border border-go/40 bg-go-wash font-semibold text-go transition-[background-color,transform] enabled:hover:border-go enabled:active:scale-95 disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:font-normal disabled:text-soft disabled:line-through disabled:opacity-60 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground"
    >
      {formatTime(slot.time)}
    </button>
  )
}

function SlotSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <p className="text-soft">{label}</p>
      <div aria-hidden="true" className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(6.4rem,1fr))] gap-2">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="h-12 rounded-md bg-panel" />
        ))}
      </div>
    </div>
  )
}
