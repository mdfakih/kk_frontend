'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { HeaderLogo } from '@/components/chrome/Logo'
import { ThemeToggle } from '@/components/chrome/ThemeToggle'
import { Notice } from '@/components/forms/Field'
import { useApi } from '@/hooks/useApi'
import { ApiError, callApi } from '@/lib/api/client'
import type { StaffUser } from '@/lib/api/types'
import { mayOpen, staffPages } from './access'
import { LoginForm } from './LoginForm'
import { StaffUserContext } from './StaffUserContext'

export function StaffShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { data: user, error, reload } = useApi<StaffUser>('staff/me', { staff: true })
  const [leaving, setLeaving] = useState(false)
  const [stillIn, setStillIn] = useState(false)

  if (error && error.code !== 'UNAUTHENTICATED') {
    return (
      <main className="wrap grid min-h-svh content-center gap-5">
        <Notice>The staff desk cannot reach the server.</Notice>
        <button type="button" onClick={reload} className="btn btn-line justify-self-start">Try again</button>
      </main>
    )
  }
  if (error) return <LoginForm onDone={reload} />
  if (!user) return <main className="wrap grid min-h-svh place-items-center text-soft">Opening the staff desk</main>

  const signOut = async () => {
    setLeaving(true)
    setStillIn(false)
    try {
      await callApi('staff/logout', { method: 'POST', staff: true })
    } catch (error) {
      // An expired session is as good as signed out.
      setStillIn(!(error instanceof ApiError && error.code === 'UNAUTHENTICATED'))
    }
    setLeaving(false)
    reload()
  }

  return (
    <div className="min-h-svh bg-panel">
      <header className="border-b border-line bg-ground">
        <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-2 py-3">
          <HeaderLogo />
          <nav aria-label="Staff desk" className="flex flex-wrap gap-1 max-md:order-last max-md:w-full">
            {staffPages.filter((page) => page.tab && page.roles.includes(user.role)).map((tab) => (
              <Link key={tab.href} href={tab.href} aria-current={pathname === tab.href ? 'page' : undefined} className="rounded-md px-3 py-2.5 font-display text-lg font-medium leading-none hover:bg-panel aria-[current=page]:bg-amber aria-[current=page]:text-[#2b2a29]">
                {tab.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <Link href="/staff/account" className="link max-w-44 truncate">{user.name}</Link>
            <button type="button" onClick={signOut} disabled={leaving} className="btn btn-line btn-sm">Sign out</button>
          </div>
        </div>
      </header>
      <main key={user.id} className="wrap py-8">
        {stillIn && (
          <div className="mb-6">
            <Notice>You are still signed in, because the server did not answer. Please press Sign out again.</Notice>
          </div>
        )}
        {mayOpen(user.role, pathname) ? (
          <StaffUserContext value={user}>{children}</StaffUserContext>
        ) : (
          <p className="rounded-md bg-ground p-8 text-lg">Your account does not include this page. <Link href="/staff" className="link">Go to the appointments</Link></p>
        )}
      </main>
    </div>
  )
}
