/**
 * The free host puts the backend to sleep after 15 quiet minutes and needs about a minute to start it.
 * Both limits are longer than that, so the first visitor waits instead of getting an error. The gateway
 * gives up first, so the browser always receives its answer.
 */
export const GATEWAY_WAIT_MS = 70_000
export const BROWSER_WAIT_MS = 75_000

const WAKE_MS = 5_000

/** Starts a sleeping backend early. The request alone is enough; its answer does not matter. */
export async function wakeBackend(): Promise<void> {
  const base = process.env.BACKEND_URL
  if (!base) return
  try {
    await fetch(`${base}/api/v1/health`, { signal: AbortSignal.timeout(WAKE_MS), cache: 'no-store' })
  } catch {
    // Expected while it starts. Whoever needs the backend next waits for it and reports real failures.
  }
}
