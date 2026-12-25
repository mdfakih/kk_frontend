'use client'

import { createContext, useContext } from 'react'
import type { StaffUser } from '@/lib/api/types'

export const StaffUserContext = createContext<StaffUser | null>(null)

/** The signed-in person. Only used below StaffShell, which shows the sign-in form to everybody else. */
export function useStaffUser(): StaffUser {
  const user = useContext(StaffUserContext)
  if (!user) throw new Error('useStaffUser needs StaffShell above it')
  return user
}
