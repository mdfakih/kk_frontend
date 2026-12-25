import { notFound } from 'next/navigation'

/** Unknown addresses get the not-found page with the normal header and footer around it. */
export function generateStaticParams() {
  return [{ missing: ['not-found'] }]
}

export default function Missing() {
  notFound()
}
