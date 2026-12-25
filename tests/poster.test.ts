import { describe, expect, it } from 'vitest'
import { checkAddress, placeCode, posterLink } from '@/lib/poster'
import { qrDrawing, qrSvg } from '@/lib/qr'

describe('placeCode', () => {
  it('turns a label into the short code the server accepts', () => {
    expect(placeCode('Main gate')).toBe('main-gate')
    expect(placeCode('  Ward 2 / Lift  ')).toBe('ward-2-lift')
    expect(placeCode('Café')).toBe('cafe')
    expect(placeCode('x'.repeat(60))).toHaveLength(40)
  })
  it('cuts long labels without a dash at the end', () => {
    expect(placeCode(`${'a'.repeat(39)} b`)).toBe('a'.repeat(39))
  })
  it('falls back when nothing can be kept', () => {
    expect(placeCode('')).toBe('poster')
    expect(placeCode('मुख्य द्वार')).toBe('poster')
  })
})

describe('checkAddress', () => {
  it('accepts a public https address and tidies it', () => {
    expect(checkAddress(' https://kazihospital.com/ ')).toEqual({ origin: 'https://kazihospital.com', problem: null })
    expect(checkAddress('kazihospital.com')).toEqual({ origin: 'https://kazihospital.com', problem: null })
  })
  it('still draws a code for a local address, but warns', () => {
    expect(checkAddress('http://localhost:3000')).toMatchObject({ origin: 'http://localhost:3000', problem: 'local' })
    expect(checkAddress('http://192.168.1.4:3000')).toMatchObject({ problem: 'local' })
    expect(checkAddress('http://kazihospital.com')).toMatchObject({ problem: 'insecure' })
  })
  it('refuses what is no address', () => {
    for (const text of ['', 'not a site', 'javascript:alert(1)', 'ftp://kazihospital.com']) expect(checkAddress(text), text).toEqual({ origin: null, problem: 'invalid' })
  })
})

describe('posterLink', () => {
  const origin = 'https://kazihospital.com'
  it('carries target, language and place', () => {
    expect(posterLink({ origin, target: 'book', choice: '', lang: 'hi', place: 'main-gate' })).toBe('https://kazihospital.com/book?lang=hi&at=main-gate')
    expect(posterLink({ origin, target: 'doctor', choice: 'yasin-kazi', lang: 'ur', place: 'poster' })).toBe('https://kazihospital.com/book?doctor=yasin-kazi&lang=ur&at=poster')
    expect(posterLink({ origin, target: 'speciality', choice: 'dental', lang: 'en', place: 'lift' })).toBe('https://kazihospital.com/book?speciality=dental&lang=en&at=lift')
  })
  it('keeps other links short', () => {
    expect(posterLink({ origin, target: 'manage', choice: '', lang: 'mr', place: 'lift' })).toBe('https://kazihospital.com/manage')
    expect(posterLink({ origin, target: 'feedback', choice: '', lang: 'mr', place: 'lift' })).toBe('https://kazihospital.com/feedback')
  })
})

describe('qr drawing', () => {
  const link = 'https://kazihospital.com/book?doctor=hrushikesh-kharosekar&lang=ur&at=main-gate'
  it('draws whole modules and leaves the middle free for the logo', () => {
    const { size, hole, path } = qrDrawing(link)
    expect((size - 17) % 4).toBe(0)
    expect((size - hole) % 2).toBe(0)
    // Error correction H repairs about 30 %; the logo may only use a small part of that.
    expect((hole * hole) / (size * size)).toBeLessThan(0.07)
    const middle = Math.floor(size / 2)
    expect(path).not.toContain(`M${middle} ${middle}h`)
    expect(path.startsWith('M0 0h7')).toBe(true)
  })
  it('makes a stand-alone file with a quiet zone of four modules', () => {
    const svg = qrSvg(link, '<path d="M0 0"/>')
    const { size } = qrDrawing(link)
    expect(svg).toContain(`viewBox="-4 -4 ${size + 8} ${size + 8}"`)
    expect(svg).toContain('<path d="M0 0"/>')
  })
})
