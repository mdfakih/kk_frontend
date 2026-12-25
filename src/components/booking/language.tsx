'use client'

import { Anek_Devanagari, Noto_Naskh_Arabic } from 'next/font/google'
import { useSyncExternalStore } from 'react'
import { languages, type Lang } from '@/content/i18n/types'

// Not preloaded: English readers never download these.
const devanagari = Anek_Devanagari({ subsets: ['devanagari'], display: 'swap', preload: false })
const arabic = Noto_Naskh_Arabic({ subsets: ['arabic'], display: 'swap', preload: false })

/** The typeface for a script the site's own fonts lack. */
export const fontOf = (lang: Lang): string | undefined => (lang === 'hi' || lang === 'mr' ? devanagari.style.fontFamily : lang === 'ur' ? arabic.style.fontFamily : undefined)

const KEY = 'booking-language'
const listeners = new Set<() => void>()
let chosen: Lang | null = null

export const isLang = (value: string | null): value is Lang => languages.some((language) => language.id === value)

function read(): Lang {
  if (chosen) return chosen
  try {
    const saved = localStorage.getItem(KEY)
    if (isLang(saved)) chosen = saved
  } catch {
    // Storage can be blocked. English is a fine default.
  }
  return chosen ?? 'en'
}

function choose(lang: Lang) {
  chosen = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    // The choice still holds for this visit.
  }
  listeners.forEach((notify) => notify())
}

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function useLanguage() {
  const lang = useSyncExternalStore<Lang>(subscribe, read, () => 'en')
  const details = languages.find((language) => language.id === lang) ?? languages[0]
  return { ...details, lang, choose, font: fontOf(lang) }
}

export function LanguagePicker({ lang, choose }: { lang: Lang; choose: (lang: Lang) => void }) {
  return (
    <div role="group" aria-label="Language" className="flex flex-wrap gap-1.5" dir="ltr">
      {languages.map((language) => (
        <button
          key={language.id}
          type="button"
          lang={language.id}
          onClick={() => choose(language.id)}
          aria-pressed={language.id === lang}
          className="min-h-11 rounded-md border border-line px-3.5 text-lg leading-none transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground"
        >
          {language.label}
        </button>
      ))}
    </div>
  )
}
