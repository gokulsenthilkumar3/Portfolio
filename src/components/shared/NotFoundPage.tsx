'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { useAdmin } from '@/components/admin/AdminProvider'
import { LostCity } from '@/components/shared/LostCity'
import { closestPage } from '@/lib/closest-page'
import { getSitePages } from '@/lib/site-pages'

// Loaded only when this page is open, so the questions do not slow down the rest of the site.
const CommitCity = dynamic(() => import('@/components/shared/CommitCity').then((module) => module.CommitCity), { ssr: false, loading: () => <div className="city city--loading" /> })

const noChanges = () => () => {}
function readable(path: string) {
  try { path = decodeURIComponent(path) } catch { /* keep the address as it was typed */ }
  return path.length > 60 ? `${path.slice(0, 60)}…` : path
}

export function NotFoundPage() {
  const { portfolioData } = useAdmin()
  // Only the browser knows the address that was asked for.
  const path = useSyncExternalStore(noChanges, () => window.location.pathname, () => '')
  const groups = getSitePages(portfolioData)
  const guess = path ? closestPage(path, groups.flatMap(({ links }) => links)) : undefined

  return (
    <article className="ed-shell">
      <div className="ed-frame">
        <header className="ed-page-head lost">
          <div className="lost__text">
            <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span aria-current="page">Page not found</span></nav>
            <h1><span className="lost__code">404.</span> Nothing lives here.</h1>
            <p>{path ? <>There is no page at <span className="lost__path">{readable(path)}</span>. </> : 'There is no page at this address. '}The link may be old or mistyped.</p>
            {guess && <p className="lost__guess">Were you looking for <Link href={guess.href}>{guess.label}</Link>?</p>}
            <div className="lost__actions">
              <Link href="/" className="ed-btn-solid">Go to the home page</Link>
              <Link href="/projects/" className="ed-btn-outline">All projects</Link>
              <Link href="/resume/" className="ed-btn-outline">Resume</Link>
              <Link href="/sitemap/">See every page</Link>
            </div>
          </div>
          <LostCity />
        </header>
        <section id="game" className="ed-section lost__game" aria-labelledby="game-title">
          <header className="ed-section__head">
            <h2 id="game-title" className="ed-section__title">Commit City.</h2>
            <p className="ed-section__intro">A coding game that teaches. Fix, finish and order real programs, from your first loop to OOP and DSA. Every right answer lights up more of the city.</p>
          </header>
          <CommitCity />
        </section>
      </div>
    </article>
  )
}
