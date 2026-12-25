import Link from 'next/link'
import { site } from '@/lib/site'

/* eslint-disable @next/next/no-img-element -- small static SVGs gain nothing from the image optimiser */

/** The hospital's own logo, traced from the original artwork. One file per background. */
export function HeaderLogo() {
  return (
    <Link href="/" aria-label={`${site.name}, home`} className="block shrink-0">
      <img src="/brand/lockup.svg" alt="" width={160} height={60} className="h-13 w-auto dark:hidden lg:h-15" />
      <img src="/brand/lockup-on-dark.svg" alt="" width={160} height={60} className="hidden h-13 w-auto dark:block lg:h-15" />
    </Link>
  )
}

export function FooterLogo() {
  return <img src="/brand/logo-on-dark.svg" alt={site.name} width={260} height={176} loading="lazy" className="h-44 w-auto" />
}
