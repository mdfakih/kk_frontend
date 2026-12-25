import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'
import { mainNav, site } from '@/lib/site'
import { HeaderLogo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { NavLink } from './NavLink'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-ground">
      <div className="wrap flex h-18 items-center gap-6 lg:h-21">
        <HeaderLogo />
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <NavLink key={item.href} {...item} />
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle />
          <a href={site.phone.href} className="btn btn-line btn-sm num hidden xl:inline-flex">
            <Icon name="phone" /> {site.phone.label}
          </a>
          <Link href="/book" className="btn btn-amber btn-sm hidden sm:inline-flex">
            Book appointment
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
