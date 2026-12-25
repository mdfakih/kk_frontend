import Link from 'next/link'
import { ambulance, footerNav, site } from '@/lib/site'
import { FooterLogo } from './Logo'

export function Footer() {
  return (
    <footer className="no-print bg-coal text-on-coal">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.1fr_2fr] lg:py-20">
        <div>
          <FooterLogo />
          <address className="mt-8 not-italic leading-relaxed text-on-coal-soft">
            {site.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
        <div className="grid gap-10 sm:grid-cols-3">
          {footerNav.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-xl">{group.title}</h2>
              <ul className="mt-4 grid gap-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-1 text-on-coal-soft underline-offset-4 hover:text-on-coal hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="border-t border-white/20 pt-8 sm:col-span-3">
            <p className="flex flex-wrap items-baseline gap-x-8 gap-y-2 font-display text-2xl font-semibold">
              <a href={site.phone.href} className="num hover:text-amber">{site.phone.label}</a>
              <a href={site.phoneAlt.href} className="num hover:text-amber">{site.phoneAlt.label}</a>
              <a href={`mailto:${site.email}`} className="text-lg font-medium hover:text-amber">{site.email}</a>
            </p>
            <p className="mt-4 text-on-coal-soft">
              Open 24 hours. For a government ambulance dial{' '}
              <a href={ambulance.href} className="font-semibold text-on-coal underline underline-offset-4">{ambulance.label}</a>.
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap flex flex-wrap justify-between gap-3 py-5 text-[0.95rem] text-on-coal-soft">
          <span>{site.name}, Bhiwandi</span>
          <Link href="/staff" className="hover:text-on-coal hover:underline">Staff desk</Link>
        </p>
      </div>
    </footer>
  )
}
