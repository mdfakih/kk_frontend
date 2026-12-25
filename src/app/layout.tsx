import type { Metadata, Viewport } from 'next'
import { Anek_Latin, Mukta } from 'next/font/google'
import { site } from '@/lib/site'
import './globals.css'

const anek = Anek_Latin({ subsets: ['latin'], variable: '--font-anek-latin', display: 'swap' })
const mukta = Mukta({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-mukta', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, Bhiwandi`, template: `%s | ${site.shortName}` },
  description:
    'Multispeciality hospital in Bhiwandi, open 24 hours. Book an appointment online with 17 consultants across 14 specialities.',
  openGraph: { type: 'website', siteName: site.name, locale: 'en_IN' },
  robots: site.isPreview ? { index: false, follow: false } : undefined,
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1b1a19' },
  ],
}

// Runs before first paint so the chosen theme never flashes.
const themeScript = `try{let t=localStorage.getItem('theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){document.documentElement.dataset.theme='light'}`

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="light" className={`${anek.variable} ${mukta.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
