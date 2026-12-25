/**
 * The free host puts the backend to sleep after 15 quiet minutes and needs about a minute to start it.
 * Both limits are longer than that, so the first visitor waits instead of getting an error. The gateway
 * gives up first, so the browser always receives its answer.
 */
export const GATEWAY_WAIT_MS = 70_000
export const BROWSER_WAIT_MS = 75_000
