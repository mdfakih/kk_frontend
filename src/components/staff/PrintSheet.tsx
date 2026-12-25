'use client'

import { useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'

/**
 * What the printer gets instead of the screen. While mounted, printing shows only this sheet.
 * Next keeps visited pages alive but hidden; the effect ends then, so other pages print normally.
 */
export function PrintSheet({ page, children }: { page: string; children: React.ReactNode }) {
  useLayoutEffect(() => {
    const style = document.createElement('style')
    style.textContent = `@page { ${page} }`
    document.head.append(style)
    document.documentElement.setAttribute('data-print-sheet', '')
    return () => {
      style.remove()
      document.documentElement.removeAttribute('data-print-sheet')
    }
  }, [page])
  return createPortal(<div className="print-sheet">{children}</div>, document.body)
}
