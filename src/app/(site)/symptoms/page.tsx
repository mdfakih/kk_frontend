import type { Metadata } from 'next'
import { SymptomFinder } from '@/components/symptoms/SymptomFinder'
import { PageIntro } from '@/components/ui/PageIntro'
import { getDirectory } from '@/lib/api/directory'

export const metadata: Metadata = { title: 'Which doctor do I need?', description: 'Pick a symptom and see which kind of doctor looks after it, or whether to come to emergency now.' }

export default async function SymptomsPage() {
  const { specialities, doctors } = await getDirectory()
  return (
    <>
      <PageIntro title="Which doctor do I need?">
        <p>A guide to the right door. It does not diagnose, and it never replaces a doctor. If you are worried, call.</p>
      </PageIntro>
      <div className="wrap pb-24">
        <SymptomFinder specialities={specialities} doctors={doctors.map(({ slug, name, specialities }) => ({ slug, name, specialities }))} />
      </div>
    </>
  )
}
