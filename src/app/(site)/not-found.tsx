import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap grid min-h-[60svh] content-center py-20">
      <h1 className="t-1">This page is not here</h1>
      <p className="lead mt-5 text-soft">The address may be old or mistyped.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-amber">Go to the home page</Link>
        <Link href="/doctors" className="btn btn-line">Find a doctor</Link>
      </div>
    </div>
  )
}
