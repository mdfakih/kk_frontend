'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@/components/ui/Icon'
import { site } from '@/lib/site'

const item = 'flex flex-col items-center justify-center gap-0.5 py-2 font-display text-[0.95rem] font-semibold leading-none'

/** The three things people on a phone come for. Hidden while booking so it never covers the form. */
export function MobileBar() {
  const pathname = usePathname()
  if (pathname === '/book' || pathname === '/manage') return null
  return (
    <>
      <div aria-hidden="true" className="h-17 bg-coal lg:hidden" />
      <nav aria-label="Quick actions" className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-ground pb-[env(safe-area-inset-bottom)] lg:hidden">
        <a href={site.phone.href} className={`${item} text-alert`}>
          <Icon name="phone" className="size-6" /> Call now
        </a>
        <Link href="/book" className={`${item} bg-amber text-[#2b2a29]`}>
          <Icon name="calendar" className="size-6" /> Book
        </Link>
        <a href={site.mapsUrl} target="_blank" rel="noreferrer" className={item}>
          <Icon name="pin" className="size-6" /> Directions
        </a>
      </nav>
    </>
  )
}
