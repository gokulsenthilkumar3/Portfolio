'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAdmin } from '@/components/admin/AdminProvider'
import { isPublicPost } from '@/lib/blog'
import { useSectionLinks } from '@/lib/hooks/use-section-links'

export const SECTION_LINKS = [
  { label: 'Work', href: '/#projects', prefixMatch: '/projects' },
  { label: 'Experience', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Research', href: '/#research' },
  { label: 'Career plan', href: '/#career-plan' },
]
const LINKS: { label: string; href: string; prefixMatch?: string }[] = [...SECTION_LINKS, { label: 'Writing', href: '/blog/', prefixMatch: '/blog' }]

export function EditorialIndexHeader() {
  const pathname = usePathname()
  const { portfolioData } = useAdmin()
  const { personal } = portfolioData
  const links = LINKS.filter((link) => link.href !== '/blog/' || portfolioData.blog.some(isPublicPost))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [reading, setReading] = useState('')
  const isHome = pathname === '/'
  useSectionLinks()

  useEffect(() => {
    if (!isHome) return
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.ed-frame section[id]'))
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setReading(entry.target.id)
    }, { rootMargin: '-35% 0px -60% 0px' })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [isHome])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const currentLink = (link: typeof LINKS[number]) => {
    if (link.prefixMatch && pathname?.startsWith(link.prefixMatch)) return 'page' as const
    return isHome && reading && link.href === `/#${reading}` ? 'location' as const : undefined
  }
  const resumeCurrent = pathname?.startsWith('/resume') ? 'page' as const : undefined

  return (
    <header className="ed-header-wrap">
      <div className="ed-header">
        <Link href="/#home" className="ed-brand" data-no-transition>
          <Image src="/icon.svg" alt="" width={42} height={42} unoptimized priority className="ed-brand__mark" />
          <span className="ed-brand__text">
            <span className="ed-brand__name">{personal.name}</span>
            <span className="ed-brand__role">{personal.title}</span>
          </span>
        </Link>

        <nav className="ed-nav" aria-label="Primary navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={currentLink(link)}>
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
