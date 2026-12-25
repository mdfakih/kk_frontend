import type { Metadata } from 'next'
import { ManageBooking } from '@/components/booking/ManageBooking'
import { PageIntro } from '@/components/ui/PageIntro'

export const metadata: Metadata = { title: 'Change or cancel a booking' }

export default function ManagePage() {
  return (
    <>
      <PageIntro title="Change or cancel a booking">
        <p>You need the reference we gave you and the mobile number you booked with.</p>
      </PageIntro>
      <div className="wrap min-h-[45svh] pb-20"><ManageBooking /></div>
    </>
  )
}
