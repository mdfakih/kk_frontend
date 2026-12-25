import { afterEach, describe, expect, it, vi } from 'vitest'
import { BROWSER_WAIT_MS, GATEWAY_WAIT_MS, wakeBackend } from '@/lib/api/waiting'

const MINUTE = 60_000

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('waiting for a sleeping backend', () => {
  it('waits longer than the minute a free host needs to start', () => expect(GATEWAY_WAIT_MS).toBeGreaterThan(MINUTE))
  it('lets the gateway give up first, so the visitor gets its answer', () => expect(BROWSER_WAIT_MS).toBeGreaterThan(GATEWAY_WAIT_MS))

  it('wakes the backend through the address that needs no secret and no database', async () => {
    const fetched = vi.fn<typeof fetch>(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetched)
    vi.stubEnv('BACKEND_URL', 'https://api.example')
    await wakeBackend()
    expect(fetched).toHaveBeenCalledOnce()
    expect(fetched.mock.calls[0]?.[0]).toBe('https://api.example/api/v1/health')
    expect(JSON.stringify(fetched.mock.calls[0]?.[1] ?? {})).not.toContain('secret')
  })
  it('never fails a page because the backend does not answer', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    vi.stubEnv('BACKEND_URL', 'https://api.example')
    await expect(wakeBackend()).resolves.toBeUndefined()
  })
  it('does nothing without a backend', async () => {
    const fetched = vi.fn()
    vi.stubGlobal('fetch', fetched)
    vi.stubEnv('BACKEND_URL', '')
    await wakeBackend()
    expect(fetched).not.toHaveBeenCalled()
  })
})
