import { describe, expect, it } from 'vitest'
import backendDirectory from '../../backend/data/directory.json'
import directory from '@/content/directory.json'
import { bookingCopy } from '@/content/i18n/booking'
import { specialityName } from '@/content/i18n/specialities'
import { copyFor } from '@/content/specialities'
import { allSymptoms, searchSymptoms } from '@/content/symptoms'

const slugs = directory.specialities.map((item) => item.slug)

/** Every leaf of a nested object as "path: value". */
const leaves = (value: unknown, path = ''): [string, string][] =>
  typeof value === 'string' ? [[path, value]] : Object.entries(value as object).flatMap(([key, child]) => leaves(child, `${path}.${key}`))

describe('directory snapshot', () => {
  it('matches the data the backend starts with', () => expect(directory).toEqual(backendDirectory))
  it('has page copy for every speciality', () => slugs.forEach((slug) => expect(copyFor(slug), slug).toBeDefined()))
  it('has at least one doctor for every speciality', () => {
    slugs.forEach((slug) => expect(directory.doctors.some((doctor) => doctor.specialities.includes(slug)), slug).toBe(true))
  })
})

describe('symptom guide', () => {
  it('only points to specialities the hospital has', () => {
    for (const { id, outcome } of allSymptoms) if (outcome.kind === 'speciality') expect(slugs, id).toContain(outcome.slug)
  })
  it('has unique ids', () => expect(new Set(allSymptoms.map((s) => s.id)).size).toBe(allSymptoms.length))
  it.each(['chest-pain-now', 'breathless-rest', 'stroke', 'fit-now', 'vomit-blood', 'severe-belly', 'burn', 'self-harm'])('sends %s to emergency, never to a booking', (id) => {
    expect(allSymptoms.find((s) => s.id === id)?.outcome.kind).toBe('emergency')
  })
  it('understands everyday Hindi words', () => {
    expect(searchSymptoms('ghutna').map((s) => s.id)).toEqual(['knee'])
    expect(searchSymptoms('daant').map((s) => s.id)).toEqual(['tooth'])
  })
  it('returns nothing for an empty search', () => expect(searchSymptoms(' a ')).toEqual([]))
})

describe('translations', () => {
  const english = new Map(leaves(bookingCopy.en))
  it.each(['hi', 'mr', 'ur'] as const)('%s has no blank or untranslated text', (lang) => {
    for (const [path, text] of leaves(bookingCopy[lang])) {
      expect(text.trim(), path).not.toBe('')
      expect(text, path).not.toBe(english.get(path))
    }
  })
  it.each(['hi', 'mr', 'ur'] as const)('%s names every speciality', (lang) => {
    directory.specialities.forEach(({ slug, name }) => expect(specialityName(slug, name, lang), slug).not.toBe(name))
  })
  it('falls back to English for a new speciality', () => expect(specialityName('new-one', 'New one', 'hi')).toBe('New one'))
})
