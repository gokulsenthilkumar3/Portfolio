'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useAdmin } from '@/components/admin/AdminProvider'
import { SECTION_LINKS } from '@/components/portfolio/designs/EditorialIndexHeader'
import { isPublicPost } from '@/lib/blog'

const MORE = [['All projects', '/projects/'], ['Resume', '/resume/'], ['What I am doing now', '/now/'], ['Get the apps', '/downloads/'], ['Guestbook', '/guestbook/']]

/** One footer for every Editorial page: who, where to go, how to connect. */
export function EditorialFooter({ onSearch }: { onSearch: () => void }) {
  const { personal, blog } = useAdmin().portfolioData
  const hasPosts = blog.some(isPublicPost)
  const connect = [
    ['Email', `mailto:${personal.email}`], ['GitHub', personal.github], ['LinkedIn', personal.linkedin], ['X', personal.twitter],
  ].filter((link): link is [string, string] => Boolean(link[1]))

  const backToTop = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })

  return (
    <footer className="ed-footer no-print">
      <div className="ed-footer__main">
        <div className="ed-footer__about">
          <Image src="/icon.svg" alt="" width={48} height={48} unoptimized />
          <p className="ed-footer__name">{personal.name}</p>
          <p>{personal.title}</p>
          <p>{personal.location}</p>
        </div>
        <nav aria-labelledby="ed-footer-home">
          <h2 id="ed-footer-home">Portfolio</h2>
          <ul>
            {SECTION_LINKS.map(({ label, href }) => <li key={href}><Link href={href}>{label}</Link></li>)}
            <li><Link href="/#contact">Contact</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="ed-footer-more">
          <h2 id="ed-footer-more">More</h2>
          <ul>
            {hasPosts && <li><Link href="/blog/">Writing</Link></li>}
            {MORE.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
          </ul>
        </nav>
        <nav aria-labelledby="ed-footer-connect">
          <h2 id="ed-footer-connect">Connect</h2>
          <ul>
            {connect.map(([label, href]) => (
              <li key={label}>
                <a href={href} data-no-transition {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="ed-footer__base">
        <p>© {new Date().getFullYear()} {personal.name}</p>
        <div>
          {hasPosts && <a href="/feed.xml">RSS</a>}
          <Link href="/sitemap/">Sitemap</Link>
          <button type="button" onClick={onSearch}>Find a page <kbd>Ctrl K</kbd></button>
          <button type="button" onClick={backToTop}>Back to top</button>
        </div>
      </div>
    </footer>
  )
}
