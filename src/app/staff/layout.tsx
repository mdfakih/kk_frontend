import type { Metadata } from 'next'
import { StaffShell } from '@/components/staff/StaffShell'

export const metadata: Metadata = { title: 'Staff desk', robots: { index: false, follow: false } }

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <StaffShell>{children}</StaffShell>
}
