import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'
const isPreview = process.env.NEXT_PUBLIC_PREVIEW !== 'false'

// Everything is served from our own origin, so the policy can stay closed.
// Inline scripts are allowed because pages are prerendered and cannot carry a per-request nonce.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  ...(isPreview ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
]

// Addresses of the old WordPress site, so existing links and search results keep working.
const oldSiteRedirects = [
  ['/about-us', '/about'],
  ['/find-a-doctor', '/doctors'],
  ['/our-location', '/contact'],
  ['/services', '/specialities'],
  ['/services/critical-care', '/specialities/critical-care'],
  ['/services/surgery', '/specialities/general-surgery'],
  ['/services/orthopaedic', '/specialities/orthopaedics'],
] as const

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'] },
  headers: async () => [{ source: '/:path*', headers: securityHeaders }],
  redirects: async () =>
    oldSiteRedirects.map(([source, destination]) => ({ source, destination, permanent: true })),
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
}

export default nextConfig
