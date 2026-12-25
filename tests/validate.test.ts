import { describe, expect, it } from 'vitest'
import { clearError, normalisePhone, validateAll, validateField, withoutBlanks } from '@/lib/validate'

describe('normalisePhone', () => {
  it.each([['9876543210'], ['+91 98765 43210'], ['919876543210'], ['09876543210'], ['98765-43210'], ['९८७६५४३२१०'], ['۹۸۷۶۵۴۳۲۱۰']])('accepts %s', (input) => {
    expect(normalisePhone(input)).toBe('9876543210')
  })
  it.each([['12345'], ['5876543210'], ['98765432101'], ['phone'], ['']])('refuses "%s"', (input) => {
    expect(normalisePhone(input)).toBeNull()
  })
  it('keeps a mobile number that itself starts with 91', () => expect(normalisePhone('9198765432')).toBe('9198765432'))
})

describe('validateField', () => {
  it('reports codes the screens can translate', () => {
    expect(validateField('  ', { required: true })).toBe('required')
    expect(validateField('', {})).toBeNull()
    expect(validateField('abcdef', { max: 5 })).toBe('too_long')
    expect(validateField('a@b', { kind: 'email' })).toBe('invalid')
    expect(validateField('a@b.in', { kind: 'email' })).toBeNull()
    expect(validateField('4.5', { kind: 'integer' })).toBe('invalid')
    expect(validateField('121', { kind: 'integer', from: 0, to: 120 })).toBe('out_of_range')
  })
  it('collects only the fields that fail', () => {
    expect(validateAll({ name: '', phone: '9876543210' }, { name: { required: true }, phone: { required: true, kind: 'phone' } })).toEqual({ name: 'required' })
  })
})

it('drops blanks and trims the rest', () => expect(withoutBlanks({ a: ' x ', b: ' ' })).toEqual({ a: 'x' }))
it('clears one error without touching the original', () => {
  const errors = { a: 'required', b: 'invalid' } as const
  expect(clearError(errors, 'a')).toEqual({ b: 'invalid' })
  expect(errors).toEqual({ a: 'required', b: 'invalid' })
})
