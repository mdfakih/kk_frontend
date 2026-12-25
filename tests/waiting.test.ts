import { expect, it } from 'vitest'
import { BROWSER_WAIT_MS, GATEWAY_WAIT_MS } from '@/lib/api/waiting'

it('waits longer than the minute a free host needs to start the backend', () => expect(GATEWAY_WAIT_MS).toBeGreaterThan(60_000))
it('lets the gateway give up first, so the visitor gets its answer', () => expect(BROWSER_WAIT_MS).toBeGreaterThan(GATEWAY_WAIT_MS))
