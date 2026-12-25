import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import snapshot from '@/content/directory.json'
import type { Directory, Doctor, Envelope } from './types'

export const DIRECTORY_TAG = 'directory'
const TIMEOUT_MS = 8_000

const isBuild = process.env.NEXT_PHASE === 'phase-production-build'
const isDev = process.env.NODE_ENV === 'development'

/**
 * Doctors and OPD hours. Staff edits expire the tag at once (see app/api/[...path]/route.ts).
 * The bundled snapshot is only for builds and local work without a backend. At runtime a failure
 * throws, so Next.js keeps serving the last good page instead of reviving first-run data.
 */
export async function getDirectory(): Promise<Directory> {
  'use cache'
  cacheTag(DIRECTORY_TAG)
  cacheLife({ stale: 300, revalidate: 300, expire: 31_536_000 })

  const base = process.env.BACKEND_URL
  if (!base) return snapshot as Directory
  try {
    const response = await fetch(`${base}/api/v1/directory`, {
      headers: { 'x-proxy-secret': process.env.PROXY_SECRET ?? '' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const envelope = (await response.json()) as Envelope<Directory>
    if (!envelope.success) throw new Error(`Directory request failed: ${envelope.error.code}`)
    return envelope.data
  } catch (error) {
    if (isBuild || isDev) {
      console.warn('Backend not reachable, using the bundled doctor snapshot.')
      return snapshot as Directory
    }
    throw error
  }
}

export async function getDoctor(slug: string): Promise<Doctor | undefined> {
  const { doctors } = await getDirectory()
  return doctors.find((doctor) => doctor.slug === slug)
}
