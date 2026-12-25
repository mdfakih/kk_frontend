import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  if (site.isPreview) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/staff', '/manage', '/api/'] }, sitemap: `${site.url}/sitemap.xml` }
}
