/** Without characters people mix up when they read them aloud or copy them by hand. */
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'
const GROUPS = 4
const GROUP_LENGTH = 4

export const MIN_PASSWORD = 10

/** A random password such as "k7fm-x3qp-ht8w-m2ca", about 79 bits. */
export function makePassword(): string {
  const wanted = GROUPS * GROUP_LENGTH
  // Bytes beyond the last full round of the alphabet are thrown away, so every character is equally likely.
  const limit = 256 - (256 % LETTERS.length)
  const pick = (): string[] => {
    const usable = [...crypto.getRandomValues(new Uint8Array(wanted * 2))].filter((byte) => byte < limit).slice(0, wanted)
    return usable.length < wanted ? pick() : usable.map((byte) => LETTERS[byte % LETTERS.length])
  }
  const letters = pick().join('')
  return Array.from({ length: GROUPS }, (_, i) => letters.slice(i * GROUP_LENGTH, (i + 1) * GROUP_LENGTH)).join('-')
}
