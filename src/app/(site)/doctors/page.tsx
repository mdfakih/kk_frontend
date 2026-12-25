import type { Metadata } from 'next'
import { ClosingBand } from '@/components/chrome/ClosingBand'
import { DoctorFinder } from '@/components/doctors/DoctorFinder'
import { PageIntro } from '@/components/ui/PageIntro'
import { getDirectory } from '@/lib/api/directory'

export const metadata: Metadata = {
  title: 'Find a doctor',
  description: 'Consultants at Kazi Hospital, Bhiwandi, with their qualifications and outpatient hours.',
}

export default async function DoctorsPage() {
  const directory = await getDirectory()
  return (
    <>
      <PageIntro title="Find a doctor">
        <p>{directory.doctors.length} consultants, with the hours they see patients. Open a name to see free times.</p>
      </PageIntro>
      <div className="wrap pb-24"><DoctorFinder directory={directory} /></div>
      <ClosingBand title="Not sure who to see? Call and ask." />
    </>
  )
}
