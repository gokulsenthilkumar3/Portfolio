'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAdmin } from '@/components/admin/AdminProvider'
import { DesignSwitcher } from '@/components/shared/DesignSwitcher'
import { getAvailabilityDisplay, getShortIdentity } from '@/lib/portfolio-helpers'

const GRID_LINKS = [
  { label: 'Work', href: '/#projects', match: '/projects' },
  { label: 'About', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Notes', href: '/blog/', match: '/blog' },
  { label: 'Apps', href: '/downloads/', match: '/downloads' },
]

export function SystemsGridHeader() {
  const pathname = usePathname()
  const { portfolioData } = useAdmin()
  const { personal } = portfolioData
  const [mobileOpen, setMobileOpen] = useState(false)
  const shortName = getShortIdentity(personal.name).toUpperCase()
  const availability = getAvailabilityDisplay(personal.availability)

  return (
    <header className="sg-header-wrap">
      <div className="sg-header">
        <Link href="/#home" className="sg-brand" data-no-transition>
          <span className="sg-brand__name">{shortName}.</span>
          <span className="sg-brand__status">
            <span className={`sg-status-dot ${availability.isAvailable ? 'is-live' : ''}`} aria-hidden="true" />
            {availability.shortLabel}
          </span>
        </Link>

        <nav className="sg-nav" aria-label="Primary navigation">
          {GRID_LINKS.map((link) => {
            const isCurrent = Boolean(link.match && pathname?.startsWith(link.match))
            return (
              <Link key={link.label} href={link.href} aria-current={isCurrent ? 'page' : undefined}>
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="sg-header__actions">
          <DesignSwitcher variant="grid" compact />
          {personal.resume && (
            <Link
              href="/resume/"
              className="sg-btn sg-btn--ghost sg-btn--sm"
              aria-current={pathname?.startsWith('/resume') ? 'page' : undefined}
            >
              <FileText size={13} aria-hidden="true" />
              <span>Resume</span>
            </Link>
          )}
          <Link href="/#contact" className="sg-btn sg-btn--primary sg-btn--sm">
            Get in Touch
          </Link>
        </div>

        <button
          type="button"
          className="sg-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
        >
          {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="sg-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <div className="sg-mobile-drawer__switcher">
            <span>Design Style</span>
            <DesignSwitcher variant="grid" compact />
          </div>
          <nav className="sg-mobile-drawer__links" aria-label="Mobile sections">
            {GRID_LINKS.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setMobileOpen(false)}>
                {link.label}
              </Link>
            ))}
            {personal.resume && (
              <Link href="/resume/" onClick={() => setMobileOpen(false)}>
                Resume
              </Link>
            )}
            <Link href="/#contact" onClick={() => setMobileOpen(false)}>
              Get in Touch
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
