'use client'

import { useCallback, useEffect, useState } from 'react'
import { ApiError, callApi } from '@/lib/api/client'
import type { Meta } from '@/lib/api/types'

type State<T> = { key: string; data?: T; meta?: Meta; error?: ApiError }

/** Loads one GET endpoint. Pass null to wait. Answers for an older path are dropped. */
export function useApi<T>(path: string | null, options: { staff?: boolean } = {}) {
  const { staff = false } = options
  const [version, setVersion] = useState(0)
  const [state, setState] = useState<State<T>>({ key: '' })
  const key = path === null ? '' : `${path}#${version}`

  useEffect(() => {
    if (path === null) return
    let current = true
    callApi<T>(path, { staff })
      .then(({ data, meta }) => current && setState({ key, data, meta }))
      .catch((error: ApiError) => {
        // Keep what is on screen when a refresh fails, but never under another path's heading.
        if (current) setState((old) => (old.key.startsWith(`${path}#`) ? { ...old, key, error } : { key, error }))
      })
    return () => {
      current = false
    }
  }, [path, staff, key])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const settled = state.key === key
  const samePath = path !== null && state.key.startsWith(`${path}#`)
  return {
    data: samePath ? state.data : undefined,
    meta: samePath ? state.meta : undefined,
    error: settled ? state.error : undefined,
    loading: path !== null && !settled,
    reload,
  }
}
