import { Footer } from '@/components/chrome/Footer'
import { Header } from '@/components/chrome/Header'
import { MobileBar } from '@/components/chrome/MobileBar'
import { HospitalJsonLd } from '@/components/chrome/JsonLd'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="btn btn-coal fixed left-4 top-3 z-60 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <MobileBar />
      <HospitalJsonLd />
    </>
  )
}
