import type { Metadata } from 'next'
import { HealthCheckPicker } from '@/components/forms/HealthCheckPicker'
import { PageIntro } from '@/components/ui/PageIntro'
import { healthChecks } from '@/content/patients'

export const metadata: Metadata = { title: 'Health checks', description: 'Yearly, heart, diabetes and kidney checks at Kazi Hospital, Bhiwandi.' }

export default function HealthChecksPage() {
  return (
    <>
      <PageIntro title="Find it before it hurts">
        <p>High sugar, high blood pressure and early kidney disease give no warning. A simple check does.</p>
      </PageIntro>
      <div className="wrap pb-24"><HealthCheckPicker checks={healthChecks} /></div>
    </>
  )
}
