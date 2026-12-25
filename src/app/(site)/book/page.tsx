import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BookingWizard } from '@/components/booking/BookingWizard'
import { getDirectory } from '@/lib/api/directory'

export const metadata: Metadata = {
  title: 'Book an appointment',
  description: 'Choose a doctor and a free time at Kazi Hospital, Bhiwandi. In English, Hindi, Marathi or Urdu.',
}

export default async function BookPage() {
  const directory = await getDirectory()
  return (
    <div className="wrap min-h-[70svh] py-10 lg:py-14">
      <Suspense fallback={<h1 className="t-1">Book an appointment</h1>}>
        <BookingWizard directory={directory} />
      </Suspense>
    </div>
  )
}
