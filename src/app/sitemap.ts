import type { MetadataRoute } from 'next'
import { getDirectory } from '@/lib/api/directory'
import { site } from '@/lib/site'

const pages = ['', '/doctors', '/specialities', '/book', '/symptoms', '/emergency', '/health-checks', '/patients', '/about', '/careers', '/contact', '/feedback', '/privacy']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { doctors, specialities } = await getDirectory()
  return [...pages, ...doctors.map((d) => `/doctors/${d.slug}`), ...specialities.map((s) => `/specialities/${s.slug}`)].map((path) => ({ url: `${site.url}${path}` }))
}
