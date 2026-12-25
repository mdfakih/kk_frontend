'use client'

import { useRef } from 'react'
import { Icon } from '@/components/ui/Icon'
import { mainNav, site } from '@/lib/site'
import { NavLink } from './NavLink'

const extra = [
  { href: '/emergency', label: 'Emergency' },
  { href: '/health-checks', label: 'Health checks' },
  { href: '/manage', label: 'Change a booking' },
]

export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Open menu" className="grid size-11 place-items-center rounded-md hover:bg-panel lg:hidden">
        <Icon name="menu" className="size-6" />
      </button>
      <dialog ref={dialog} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none bg-amber text-[#2b2a29] open:pop">
        <div className="on-amber flex min-h-full flex-col px-5 pb-10 pt-4">
          <button type="button" onClick={close} aria-label="Close menu" className="ml-auto grid size-12 place-items-center">
            <Icon name="close" className="size-7" />
          </button>
          <nav aria-label="Mobile" className="mt-2 grid">
            {[...mainNav, ...extra].map((item) => (
              <NavLink
                key={item.href}
                {...item}
                onClick={close}
                className="border-b border-[#2b2a29]/25 py-3 font-display text-[1.7rem] font-semibold leading-tight aria-[current=page]:underline"
              />
            ))}
          </nav>
          <a href={site.phone.href} className="btn btn-coal num mt-8">
            <Icon name="phone" /> Call {site.phone.label}
          </a>
        </div>
      </dialog>
    </>
  )
}
