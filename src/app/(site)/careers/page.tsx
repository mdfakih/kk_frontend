import type { Metadata } from 'next'
import { CareerForm } from '@/components/forms/CareerForm'
import { PageIntro } from '@/components/ui/PageIntro'

export const metadata: Metadata = { title: 'Careers', description: 'Work with Kazi Hospital, Bhiwandi. Send an application to any department.' }

export default function CareersPage() {
  return (
    <>
      <PageIntro title="Work where you are needed">
        <p>Tell us what you do and how to reach you. We keep applications on file and call when a place opens in your department.</p>
      </PageIntro>
      <div className="wrap max-w-4xl! pb-24"><CareerForm /></div>
    </>
  )
}
