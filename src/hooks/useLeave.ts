import { useLayoutEffect, useRef } from 'react'

/**
 * Runs `onLeave` when the visitor moves to another page. Next keeps visited pages alive but hidden,
 * so without this a finished booking would still be on screen when somebody comes back.
 */
export function useLeave(onLeave: () => void) {
  const latest = useRef(onLeave)
  useLayoutEffect(() => {
    latest.current = onLeave
  })
  useLayoutEffect(() => () => latest.current(), [])
}
