'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAdmin } from '@/components/admin/AdminProvider'
import { DesignSwitcher } from '@/components/shared/DesignSwitcher'
import { isPublicPost } from '@/lib/blog'
import { getCareerStartYear, getShortLocation } from '@/lib/portfolio-helpers'

const INDEX_LINKS = [
  { num: '01', label: 'INDEX', href: '/#home', exactMatch: '/' },
  { num: '02', label: 'WORK', href: '/#projects', prefixMatch: '/projects' },
  { num: '03', label: 'ABOUT', href: '/#about' },
  { num: '04', label: 'WRITING', href: '/blog/', prefixMatch: '/blog' },
  { num: '05', label: 'APPS', href: '/downloads/', prefixMatch: '/downloads' },
]

export function EditorialIndexHeader() {
  const pathname = usePathname()
  const { portfolioData } = useAdmin()
  const { personal } = portfolioData
  const indexLinks = INDEX_LINKS.filter((link) => link.href !== '/blog/' || portfolioData.blog.some(isPublicPost))
    .map((link, index) => ({ ...link, num: String(index + 1).padStart(2, '0') }))
  const [mobileOpen, setMobileOpen] = useState(false)
  const careerYear = getCareerStartYear(personal.careerStart)
  const shortLocation = getShortLocation(personal.location).toUpperCase()

  return (
    <header className="ed-header-wrap">
      <div className="ed-header">
        <Link href="/#home" className="ed-brand" data-no-transition>
          <span className="ed-brand__name">{personal.name.toUpperCase()}</span>
          <span className="ed-brand__role">— {personal.title.toUpperCase()}</span>
        </Link>

        <nav className="ed-nav" aria-label="Primary navigation">
          {indexLinks.map((link) => {
            const isCurrent = Boolean(
              (link.exactMatch && pathname === link.exactMatch) ||
              (link.prefixMatch && pathname?.startsWith(link.prefixMatch))
            )
            return (
              <Link key={link.num} href={link.href} aria-current={isCurrent ? 'page' : undefined}>
                <span className="ed-nav__num">{link.num}/</span>
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="ed-header__right">
          <div className="ed-header__meta">
            <span>
              EST. {careerYear} · {shortLocation}
            </span>
            <div className="ed-header__meta-links">
              {personal.resume && (
                <Link href="/resume/" aria-current={pathname?.startsWith('/resume') ? 'page' : undefined}>
                  [RESUME]
                </Link>
              )}
              <Link href="/#contact">CONTACT</Link>
            </div>
          </div>
          <DesignSwitcher variant="editorial" compact />
        </div>

        <button
          type="button"
          className="ed-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
        >
          {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="ed-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <div className="ed-mobile-drawer__switcher">
            <span>EDITION / STYLE</span>
            <DesignSwitcher variant="editorial" compact />
          </div>
          <nav className="ed-mobile-drawer__links" aria-label="Mobile sections">
            {indexLinks.map((link) => (
              <Link key={link.num} href={link.href} onClick={() => setMobileOpen(false)}>
                <span>{link.num}/</span> {link.label}
              </Link>
            ))}
            {personal.resume && (
              <Link href="/resume/" onClick={() => setMobileOpen(false)}>
                <span>{String(indexLinks.length + 1).padStart(2, '0')}/</span> RESUME
              </Link>
            )}
            <Link href="/#contact" onClick={() => setMobileOpen(false)}>
              <span>{String(indexLinks.length + 2).padStart(2, '0')}/</span> CONTACT
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
