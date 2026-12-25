import type { Metadata } from 'next'
import Link from 'next/link'
import { ClosingBand } from '@/components/chrome/ClosingBand'
import { Icon } from '@/components/ui/Icon'
import { PageIntro } from '@/components/ui/PageIntro'
import { admissionPapers, insuranceSteps, patientRights, visitSteps } from '@/content/patients'
import { site } from '@/lib/site'

export const metadata: Metadata = { title: 'For patients and families', description: 'Your visit, admission papers, insurance and your rights as a patient.' }

const sections = [
  { id: 'visit', label: 'Your visit' },
  { id: 'admission', label: 'Admission' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'rights', label: 'Your rights' },
]

export default function PatientsPage() {
  return (
    <>
      <PageIntro title="For patients and families">
        <p>What to expect, what to carry, and what you are entitled to.</p>
      </PageIntro>
      <nav aria-label="On this page" className="wrap flex flex-wrap gap-2 pb-6">
        {sections.map((item) => <a key={item.id} href={`#${item.id}`} className="btn btn-line btn-sm">{item.label}</a>)}
      </nav>

      <section id="visit" className="wrap py-12 lg:py-16">
        <h2 className="t-2">Your visit</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {visitSteps.map((step) => (
            <li key={step.title} className="border-t-4 border-amber pt-4">
              <h3 className="t-3">{step.title}</h3>
              <p className="mt-2 text-soft">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/book" className="btn btn-amber">Book an appointment</Link>
          <Link href="/manage" className="btn btn-line">Change or cancel a booking</Link>
        </div>
      </section>

      <section id="admission" className="bg-panel">
        <div className="wrap band grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="t-2">Being admitted</h2>
            <p className="lead mt-4 text-soft">In an emergency, bring the patient. Papers can follow. For a planned stay, carry these.</p>
          </div>
          <ul className="border-t border-line">
            {admissionPapers.map((paper) => <li key={paper} className="flex gap-4 border-b border-line py-3.5 text-lg"><Icon name="check" className="mt-0.5 size-6 text-go" />{paper}</li>)}
          </ul>
        </div>
      </section>

      <section id="insurance" className="wrap band">
        <h2 className="t-2">Insurance</h2>
        <div className="mt-8 border-t border-line">
          {insuranceSteps.map((step, index) => (
            <details key={step.title} open={index === 0} className="group border-b border-line py-4">
              <summary className="t-3 flex list-none items-center justify-between gap-4 font-display font-semibold">
                {step.title}
                <Icon name="arrow" className="size-6 text-amber-ink transition-transform group-open:rotate-90" />
              </summary>
              <p className="lead mt-2 text-soft">{step.text}</p>
            </details>
          ))}
        </div>
        <a href={site.phone.href} className="btn btn-line num mt-8"><Icon name="phone" /> Ask about your insurer, {site.phone.label}</a>
      </section>

      <section id="rights" className="bg-coal text-on-coal">
        <div className="wrap band grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="t-2">Your rights here</h2>
            <p className="lead mt-4 text-on-coal-soft">From the Charter of Patients’ Rights circulated by India’s Ministry of Health and Family Welfare, in plain words.</p>
          </div>
          <ul className="border-t border-white/20">
            {patientRights.map((right) => <li key={right} className="border-b border-white/20 py-3.5 text-lg">{right}</li>)}
          </ul>
        </div>
      </section>
      <ClosingBand title="A question we have not answered? Call us." />
    </>
  )
}
