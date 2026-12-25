import type { Metadata } from 'next'
import { FeedbackForm } from '@/components/forms/FeedbackForm'
import { PageIntro } from '@/components/ui/PageIntro'

export const metadata: Metadata = { title: 'Give feedback' }

export default function FeedbackPage() {
  return (
    <>
      <PageIntro title="Tell us how we did">
        <p>Good or bad, it helps the next patient. We publish words only with your permission.</p>
      </PageIntro>
      <div className="wrap max-w-4xl! pb-24"><FeedbackForm /></div>
    </>
  )
}
