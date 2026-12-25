export const PREVIEW_COOKIE = 'kk_preview'

/** The cookie holds a digest, never the passcode itself. */
export async function previewToken(passcode: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`kazi-preview:${passcode}`))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}
