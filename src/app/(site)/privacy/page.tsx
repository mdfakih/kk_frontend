import type { Metadata } from 'next'
import { PageIntro } from '@/components/ui/PageIntro'
import { site } from '@/lib/site'

export const metadata: Metadata = { title: 'Privacy' }

const parts = [
  { title: 'What we ask for', text: 'For an appointment: the patient’s name, a mobile number and, if you choose, age, gender, email and a few words about the problem. For messages and job applications: what you type in the form. If you scan one of our QR posters to book, we also note which poster it was.' },
  { title: 'What we use it for', text: 'To arrange your visit, to answer you, or to consider you for a job. Nothing else. We do not sell it, and this website carries no advertising or tracking.' },
  { title: 'Who can see it', text: 'The front desk, and the doctor you booked. Each signs in with their own account. If our desk sends you your appointment on WhatsApp, WhatsApp carries that message. Feedback appears on the website only if you allowed it and we approved it.' },
  { title: 'What stays on your device', text: 'Your choice of light or dark theme and of booking language. Staff who sign in also receive a sign-in cookie.' },
  { title: 'Your choices', text: 'You can ask to see, correct or delete what you sent us, and you can withdraw your consent. Phone or write to us.' },
]

export default function PrivacyPage() {
  return (
    <>
      <PageIntro title="Privacy" />
      <div className="wrap max-w-4xl! grid gap-10 pb-24">
        {parts.map((part) => <section key={part.title}><h2 className="t-3">{part.title}</h2><p className="lead mt-2">{part.text}</p></section>)}
        <p className="lead">Contact: <a href={`mailto:${site.email}`} className="link">{site.email}</a>, <a href={site.phone.href} className="link num">{site.phone.label}</a>.</p>
      </div>
    </>
  )
}
