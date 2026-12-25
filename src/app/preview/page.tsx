import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Preview', robots: { index: false, follow: false } }

async function WrongCode({ searchParams }: { searchParams: PageProps<'/preview'>['searchParams'] }) {
  return (await searchParams).wrong ? <p role="alert" className="font-semibold">That code is not right. Please try again.</p> : null
}

export default function PreviewPage({ searchParams }: PageProps<'/preview'>) {
  return (
    <main className="on-amber grid min-h-svh place-items-center bg-amber px-5 text-[#2b2a29]">
      <form action="/preview/enter" method="post" className="grid w-full max-w-md gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG */}
        <img src="/brand/lockup-on-amber.svg" alt="Khatoonbi Kazi Multispeciality Hospital" width={260} height={97} />
        <h1 className="t-2">Private preview of the new website</h1>
        <p>Patients: to see a doctor, please call <a href="tel:+912522236246" className="font-semibold underline underline-offset-4">02522 236246</a>.</p>
        <label className="grid gap-1.5 font-semibold">
          Preview code
          <input name="passcode" type="password" required autoComplete="off" className="field border-[#2b2a29]! bg-white! text-[#2b2a29]!" />
        </label>
        <Suspense><WrongCode searchParams={searchParams} /></Suspense>
        <button className="btn btn-coal">Open the preview</button>
      </form>
    </main>
  )
}
