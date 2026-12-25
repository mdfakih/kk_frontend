'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function NavLink({ href, label, onClick, className }: { href: string; label: string; onClick?: () => void; className?: string }) {
  const pathname = usePathname()
  const active = pathname === href || pathname.startsWith(`${href}/`)
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={
        className ??
        'relative px-3 py-2 font-display text-[1.06rem] font-medium after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.75 after:origin-left after:scale-x-0 after:bg-amber after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100'
      }
    >
      {label}
    </Link>
  )
}
