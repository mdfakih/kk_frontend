import { describe, expect, it } from 'vitest'
import { mayOpen } from '@/components/staff/access'
import { makePassword, MIN_PASSWORD } from '@/lib/password'

describe('makePassword', () => {
  it('is long, readable aloud and never the same', () => {
    const made = Array.from({ length: 200 }, makePassword)
    for (const password of made) expect(password).toMatch(/^([a-hjkmnp-z2-9]{4}-){3}[a-hjkmnp-z2-9]{4}$/)
    expect(new Set(made).size).toBe(200)
    expect(made[0].length).toBeGreaterThan(MIN_PASSWORD)
  })
})

describe('mayOpen', () => {
  it('keeps doctors to their own pages', () => {
    for (const page of ['/staff', '/staff/leave', '/staff/account']) expect(mayOpen('doctor', page), page).toBe(true)
    for (const page of ['/staff/new', '/staff/doctors', '/staff/messages', '/staff/posters', '/staff/accounts', '/staff/unknown']) expect(mayOpen('doctor', page), page).toBe(false)
  })
  it('gives accounts to administrators only', () => {
    expect(mayOpen('admin', '/staff/accounts')).toBe(true)
    expect(mayOpen('desk', '/staff/accounts')).toBe(false)
    expect(mayOpen('desk', '/staff/posters')).toBe(true)
  })
})
