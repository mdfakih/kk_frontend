import type { FieldCode } from './api/types'

export type FieldErrors = Record<string, FieldCode>

const DIGIT_BLOCKS = [0x0966, 0x0660, 0x06f0] // Devanagari, Arabic, Urdu/Persian zero

/** Turns "+९१ ९८७६५ ४३२१०" into "9876543210". Returns null when it is not an Indian mobile number. */
export function normalisePhone(input: string): string | null {
  const ascii = [...input]
    .map((char) => {
      const code = char.codePointAt(0) ?? 0
      const zero = DIGIT_BLOCKS.find((start) => code >= start && code <= start + 9)
      return zero === undefined ? char : String(code - zero)
    })
    .join('')
  // The same rule as backend/src/lib/phone.ts
  const local = ascii.replace(/[\s().-]/g, '').replace(/^(?:\+91|91(?=\d{10}$)|0(?=\d{10}$))/, '')
  return /^[6-9]\d{9}$/.test(local) ? local : null
}

type Rule = { required?: boolean; max?: number; kind?: 'phone' | 'email' | 'integer'; from?: number; to?: number }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateField(value: string, rule: Rule): FieldCode | null {
  const text = value.trim()
  if (!text) return rule.required ? 'required' : null
  if (rule.max && text.length > rule.max) return 'too_long'
  if (rule.kind === 'phone' && !normalisePhone(text)) return 'invalid'
  if (rule.kind === 'email' && !EMAIL.test(text)) return 'invalid'
  if (rule.kind === 'integer') {
    if (!/^\d+$/.test(text)) return 'invalid'
    const number = Number(text)
    if (number < (rule.from ?? 0) || number > (rule.to ?? Infinity)) return 'out_of_range'
  }
  return null
}

export function validateAll(values: Record<string, string>, rules: Record<string, Rule>): FieldErrors {
  return Object.fromEntries(
    Object.entries(rules)
      .map(([name, rule]) => [name, validateField(values[name] ?? '', rule)] as const)
      .filter((entry): entry is readonly [string, FieldCode] => entry[1] !== null),
  )
}

/** The same errors without one field, used when the visitor starts correcting it. */
export function clearError(errors: FieldErrors, name: string): FieldErrors {
  return Object.fromEntries(Object.entries(errors).filter(([key]) => key !== name))
}

/** Empty optional fields are left out instead of being sent as "". */
export function withoutBlanks(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values)
      .map(([key, value]) => [key, value.trim()] as const)
      .filter(([, value]) => value !== ''),
  )
}
