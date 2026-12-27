'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAdmin } from '@/components/admin/AdminProvider'
import { isPublicPost } from '@/lib/blog'

const LINKS = [
  { label: 'Work', href: '/#projects', prefixMatch: '/projects' },
  { label: 'Research', href: '/#research' },
  { label: 'Skills', href: '/#skills' },
  { label: 'About', href: '/#about' },
  { label: 'Writing', href: '/blog/', prefixMatch: '/blog' },
]

export function EditorialIndexHeader() {
  const pathname = usePathname()
  const { portfolioData } = useAdmin()
  const { personal } = portfolioData
  const links = LINKS.filter((link) => link.href !== '/blog/' || portfolioData.blog.some(isPublicPost))
  const [mobileOpen, setMobileOpen] = useState(false)
  const resumeCurrent = pathname?.startsWith('/resume') ? 'page' as const : undefined

  return (
    <header className="ed-header-wrap">
      <div className="ed-header">
        <Link href="/#home" className="ed-brand" data-no-transition>
          <span className="ed-brand__name">{personal.name}</span>
          <span className="ed-brand__role">{personal.title}</span>
        </Link>

        <nav className="ed-nav" aria-label="Primary navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={link.prefixMatch && pathname?.startsWith(link.prefixMatch) ? 'page' : undefined}>
              {link.label}
            </Link>
          ))}
          <Link href="/resume/" aria-current={resumeCurrent}>Resume</Link>
          <Link href="/#contact" className="ed-nav__contact">Contact</Link>
        </nav>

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
          <nav className="ed-mobile-drawer__links" aria-label="Mobile sections">
            {[...links, { label: 'Resume', href: '/resume/' }, { label: 'Contact', href: '/#contact' }].map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>{link.label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
