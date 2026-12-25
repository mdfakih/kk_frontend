import type { StaffRole } from '@/lib/api/types'

const OFFICE: readonly StaffRole[] = ['admin', 'desk']
const EVERYONE: readonly StaffRole[] = ['admin', 'desk', 'doctor']

type StaffPage = { href: string; label: string; roles: readonly StaffRole[]; tab: boolean }

/** Which role sees which page. The server checks every request again; this only keeps the screens tidy. */
export const staffPages: readonly StaffPage[] = [
  { href: '/staff', label: 'Appointments', roles: EVERYONE, tab: true },
  { href: '/staff/new', label: 'New appointment', roles: OFFICE, tab: false },
  { href: '/staff/doctors', label: 'Doctors and leave', roles: OFFICE, tab: true },
  { href: '/staff/leave', label: 'My leave', roles: ['doctor'], tab: true },
  { href: '/staff/messages', label: 'Messages', roles: OFFICE, tab: true },
  { href: '/staff/posters', label: 'QR posters', roles: OFFICE, tab: true },
  { href: '/staff/accounts', label: 'Accounts', roles: ['admin'], tab: true },
  { href: '/staff/account', label: 'My account', roles: EVERYONE, tab: false },
]

export const roleNames: Record<StaffRole, string> = { admin: 'Administrator', desk: 'Front desk', doctor: 'Doctor' }

export function mayOpen(role: StaffRole, pathname: string): boolean {
  return staffPages.find((page) => page.href === pathname)?.roles.includes(role) ?? false
}
