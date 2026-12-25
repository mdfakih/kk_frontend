'use client'

import { usePathname, useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DoctorAvatar } from '@/components/doctors/DoctorAvatar'
import { Notice } from '@/components/forms/Field'
import { Icon } from '@/components/ui/Icon'
import { bookingCopy, type BookingCopy } from '@/content/i18n/booking'
import { useLeave } from '@/hooks/useLeave'
import { ApiError, callApi } from '@/lib/api/client'
import type { Appointment, Directory, Doctor, FieldCode } from '@/lib/api/types'
import { site } from '@/lib/site'
import { formatDate, formatTime } from '@/lib/time'
import { withoutBlanks } from '@/lib/validate'
import { Confirmation } from './Confirmation'
import { DetailsStep, emptyDetails, type Details } from './DetailsStep'
import { DoctorStep } from './DoctorStep'
import { isLang, LanguagePicker, useLanguage } from './language'
import { onlineTimes, SlotPicker } from './SlotPicker'

const STEPS = ['who', 'when', 'details'] as const
type Step = (typeof STEPS)[number]
type Time = { date: string; time: string }
type Problem = { text: string; fields: Record<string, FieldCode> }

/** After these we cannot tell whether the booking was saved, so only the same request may be sent again. */
const UNCLEAR = new Set(['NETWORK', 'INTERNAL', 'RATE_LIMITED', 'other'])
const SLOT_GONE = new Set(['SLOT_TAKEN', 'SLOT_UNAVAILABLE'])

function describe(error: ApiError, copy: BookingCopy): string {
  const known = copy.errors as Record<string, string>
  if (error.code === 'VALIDATION') return copy.errors.invalid
  return known[error.code] ?? copy.errors.other
}

/** Latin names and numbers keep the site's typefaces; the other script fills in the rest. */
const scriptStyle = (font: string) => {
  const display = `var(--font-anek-latin), ${font}`
  return { fontFamily: `var(--font-mukta), ${font}`, '--font-anek': display, '--font-display': display } as React.CSSProperties
}

/** Starts afresh for another doctor link, and after a finished booking has been left behind. */
export function BookingWizard({ directory }: { directory: Directory }) {
  const params = useSearchParams()
  const pathname = usePathname()
  const [link, setLink] = useState(params)
  const [round, setRound] = useState(0)
  // While this page is hidden, the address belongs to another page: a half-filled form must not react to it.
  if (pathname === '/book' && params.toString() !== link.toString()) setLink(params)
  const startOver = useCallback(() => setRound((n) => n + 1), [])
  return <Wizard key={`${link}#${round}`} directory={directory} params={link} onLeftFinished={startOver} />
}

type WizardProps = { directory: Directory; params: ReadonlyURLSearchParams; onLeftFinished: () => void }

function Wizard({ directory, params, onLeftFinished }: WizardProps) {
  const { lang, locale, dir, font, choose } = useLanguage()
  const copy = bookingCopy[lang]
  const top = useRef<HTMLDivElement>(null)

  const asked = directory.doctors.find((d) => d.slug === params.get('doctor') && d.bookingMode === 'online')
  const [doctor, setDoctor] = useState<Doctor | null>(asked ?? null)
  const [step, setStep] = useState<Step>(asked ? 'when' : 'who')
  const [speciality, setSpeciality] = useState(() => {
    const slug = params.get('speciality') ?? ''
    return directory.specialities.some((s) => s.slug === slug) ? slug : ''
  })
  /** Set by the QR posters, so the desk sees which ones patients use. */
  const place = params.get('at')
  const [slot, setSlot] = useState<Time | null>(null)
  /** Stays when a time turns out to be taken, so the calendar reopens on the same day. */
  const [day, setDay] = useState<string | null>(null)
  const [details, setDetails] = useState<Details>(emptyDetails)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [booked, setBooked] = useState<Appointment | null>(null)
  const [unsure, setUnsure] = useState(false)
  // One id per attempt at one slot: a retry after a timeout returns the first booking, not a second.
  const requestId = useRef('')

  useLeave(() => {
    if (booked) onLeftFinished()
  })

  // A poster in Urdu opens the booking in Urdu. The visitor can still switch.
  const wanted = params.get('lang')
  const applied = useRef<string | null>(null)
  useEffect(() => {
    // Once only: this effect runs again when the visitor comes back from another page.
    if (!isLang(wanted) || applied.current === wanted) return
    applied.current = wanted
    choose(wanted)
  }, [wanted, choose])

  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    top.current?.scrollIntoView({ block: 'start' })
    // The confirmation moves focus to its own heading.
    if (!booked) top.current?.focus({ preventScroll: true })
  }, [step, booked])

  const pickDoctor = (next: Doctor) => {
    setDoctor(next)
    setSlot(null)
    setDay(null)
    setProblem(null)
    setStep('when')
  }
  const pickSlot = (date: string, time: string) => {
    requestId.current = crypto.randomUUID()
    setSlot({ date, time })
    setDay(date)
    setProblem(null)
    setStep('details')
  }
  const restart = () => {
    setBooked(null)
    setDoctor(null)
    setSlot(null)
    setStep('who')
  }

  const submit = async () => {
    if (!doctor || !slot || sending) return
    setSending(true)
    setProblem(null)
    const { age, ...rest } = withoutBlanks(details)
    try {
      const { data } = await callApi<Appointment>('appointments', {
        method: 'POST',
        body: { ...rest, ...(age ? { age: Number(age) } : {}), ...slot, requestId: requestId.current, doctorSlug: doctor.slug, language: lang, ...(place ? { source: 'qr', place } : {}), consent: true },
      })
      setUnsure(false)
      setBooked(data)
      setDetails(emptyDetails)
    } catch (caught) {
      const error = caught instanceof ApiError ? caught : new ApiError('other', '')
      // A rate limit is only unclear when an earlier try already was.
      const unclear = UNCLEAR.has(error.code) && (unsure || error.code !== 'RATE_LIMITED')
      setUnsure(unclear)
      setProblem({ text: unclear && error.code !== 'RATE_LIMITED' ? copy.errors.NETWORK : describe(error, copy), fields: error.fields })
      if (SLOT_GONE.has(error.code)) {
        setSlot(null)
        setStep('when')
      }
    } finally {
      setSending(false)
    }
  }

  const current = STEPS.indexOf(step)
  const locked = sending || unsure
  return (
    <div ref={top} tabIndex={-1} lang={lang} dir={dir} style={font ? scriptStyle(font) : undefined} className="scroll-mt-28 outline-none">
      {booked ? (
        <Confirmation appointment={booked} copy={copy} locale={locale} onAnother={restart} />
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <h1 className="t-1">{copy.title}</h1>
            <LanguagePicker lang={lang} choose={choose} />
          </div>
          <a href={site.phone.href} className="mt-6 flex items-center gap-3 rounded-md bg-alert-wash px-4 py-3 font-semibold leading-snug text-alert">
            <Icon name="alert" className="size-6" />
            <span>
              {copy.emergency} <span dir="ltr" className="num whitespace-nowrap underline underline-offset-4">{site.phone.label}</span>
            </span>
          </a>

          <ol className="mt-8 grid grid-cols-3 gap-2">
            {STEPS.map((id, index) => (
              <li key={id} aria-current={id === step ? 'step' : undefined}>
                <button type="button" disabled={index >= current || locked} onClick={() => setStep(id)} className={`w-full border-t-4 pt-2 text-start font-display font-semibold leading-tight transition-colors disabled:cursor-default sm:text-xl ${index <= current ? 'border-amber' : 'border-line text-soft'}`}>
                  {copy.steps[id]}
                </button>
              </li>
            ))}
          </ol>

          <div className={`mt-8 grid gap-10 ${step === 'who' ? '' : 'lg:grid-cols-[1fr_20rem]'}`}>
            <div key={step} className="pop min-w-0 max-lg:order-2">
              {step === 'when' && problem && (
                <div className="mb-5">
                  <Notice>{problem.text}</Notice>
                </div>
              )}
              {step === 'who' && <DoctorStep directory={directory} copy={copy} lang={lang} locale={locale} speciality={speciality} onSpeciality={setSpeciality} onPick={pickDoctor} />}
              {step === 'when' && doctor && <SlotPicker key={doctor.slug} path={onlineTimes(doctor.slug)} copy={copy} locale={locale} value={slot} startDate={day} onPick={pickSlot} />}
              {step === 'details' && <DetailsStep copy={copy} details={details} onChange={setDetails} onSubmit={submit} sending={sending} unsure={unsure} problem={problem?.text ?? null} serverFields={problem?.fields ?? {}} />}
            </div>
            {doctor && step !== 'who' && (
              <aside className="max-lg:order-1 lg:sticky lg:top-28 lg:self-start">
                <div className="rounded-md bg-panel p-5">
                  <div className="flex items-center gap-4">
                    <DoctorAvatar name={doctor.name} slug={doctor.slug} photo={doctor.photo} className="size-16" />
                    <div className="min-w-0">
                      <p dir="ltr" className="font-display text-xl font-semibold leading-tight">{doctor.name}</p>
                      <button type="button" disabled={locked} onClick={() => setStep('who')} className="link disabled:opacity-50">{copy.change}</button>
                    </div>
                  </div>
                  {slot && step === 'details' && (
                    <div className="num mt-4 border-t border-line pt-4">
                      <p className="font-display text-xl font-semibold leading-snug">
                        {formatDate(slot.date, { weekday: 'long', day: 'numeric', month: 'long' }, locale)}, <span dir="ltr">{formatTime(slot.time)}</span>
                      </p>
                      <button type="button" disabled={locked} onClick={() => setStep('when')} className="link disabled:opacity-50">{copy.change}</button>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </>
      )}
    </div>
  )
}
