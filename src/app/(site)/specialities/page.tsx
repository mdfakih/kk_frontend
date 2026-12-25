import type { Metadata } from 'next'
import { ClosingBand } from '@/components/chrome/ClosingBand'
import { SpecialityIndex } from '@/components/home/SpecialityIndex'
import { PageIntro } from '@/components/ui/PageIntro'
import { getDirectory } from '@/lib/api/directory'

export const metadata: Metadata = { title: 'Specialities', description: 'Fourteen specialities at Kazi Hospital, Bhiwandi, plus diagnostics, physiotherapy and pharmacy.' }

const support = [
  { name: 'Diagnostics', text: 'Tests your doctor asks for, done here.' },
  { name: 'Physiotherapy', text: 'Exercise and hands-on treatment after surgery, injury or stroke.' },
  { name: 'Pharmacy', text: 'Medicines from the prescription, before you leave the building.' },
]

export default async function SpecialitiesPage() {
  const directory = await getDirectory()
  return (
    <>
      <PageIntro title="Specialities">
        <p>Each one explains what the doctors look after, when to come, and what to bring.</p>
      </PageIntro>
      <div className="wrap pb-20">
        <SpecialityIndex directory={directory} />
        <h2 className="t-2 mt-20">Under the same roof</h2>
        <ul className="mt-6 grid gap-8 md:grid-cols-3">
          {support.map((item) => (
            <li key={item.name} className="border-t-2 border-ink pt-4">
              <h3 className="t-3">{item.name}</h3>
              <p className="mt-1 text-soft">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <ClosingBand />
    </>
  )
}
