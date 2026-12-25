import { site } from '@/lib/site'

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export function HospitalJsonLd() {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Hospital',
        name: site.name,
        url: site.url,
        logo: `${site.url}/brand/logo.svg`,
        telephone: '+91-2522-236246',
        email: site.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${site.address[0]}, ${site.address[1]}`,
          addressLocality: 'Bhiwandi',
          addressRegion: 'Maharashtra',
          addressCountry: 'IN',
        },
        openingHours: 'Mo-Su 00:00-24:00',
      }}
    />
  )
}
