'use client'

import { Icon } from '@/components/ui/Icon'

export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      root.dataset.theme = next
      try {
        localStorage.setItem('theme', next)
      } catch {
        // Private browsing can refuse storage. The theme still applies to this visit.
      }
    }
    if (document.startViewTransition) document.startViewTransition(apply)
    else apply()
  }

  return (
    <button type="button" onClick={toggle} aria-label="Switch between light and dark" className="grid size-11 place-items-center rounded-md hover:bg-panel">
      <Icon name="moon" className="size-5 dark:hidden" />
      <Icon name="sun" className="hidden size-5 dark:block" />
    </button>
  )
}
