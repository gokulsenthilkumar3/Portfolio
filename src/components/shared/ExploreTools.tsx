'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useAdmin } from '@/components/admin/AdminProvider'
import { EditorialFooter } from '@/components/portfolio/designs/EditorialFooter'
import { useFocusTrap } from '@/lib/hooks/use-focus-trap'
import { getSitePages } from '@/lib/site-pages'

export function ExploreTools() {
  const pathname = usePathname()
  const { portfolioData } = useAdmin()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useFocusTrap(open, panel, { initialFocusRef: input, onClose: () => setOpen(false) })

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setQuery(''); setOpen(v => !v) } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  // Hold the page still while the window is open, so the wheel scrolls the list and not the page behind it.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const { overflow, paddingRight } = root.style
    const scrollbar = window.innerWidth - root.clientWidth
    window.__portfolioLenis?.stop()
    root.style.overflow = 'hidden'
    if (scrollbar) root.style.paddingRight = `${scrollbar}px`
    return () => {
      root.style.overflow = overflow
      root.style.paddingRight = paddingRight
      window.__portfolioLenis?.start()
    }
  }, [open])

  if (pathname.startsWith('/admin')) return null
  const search = query.trim().toLowerCase()
  const groups = getSitePages(portfolioData)
    .map(group => ({ ...group, links: group.links.filter(({ label }) => label.toLowerCase().includes(search)) }))
    .filter(group => group.links.length)
  const first = groups[0]?.links[0]

  return <>
    <EditorialFooter onSearch={() => { setQuery(''); setOpen(true) }} />
    {open && (
      <div className="command-backdrop" onClick={() => setOpen(false)}>
        <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="command-title" className="command-panel" data-lenis-prevent onClick={e => e.stopPropagation()}>
          <div className="command-panel__head">
            <h2 id="command-title">Find a page or project</h2>
            <button type="button" onClick={() => setOpen(false)}>Close</button>
          </div>
          <form onSubmit={e => { e.preventDefault(); if (search && first) window.location.assign(first.href) }}>
            <label htmlFor="command-query" className="sr-only">Search</label>
            <input ref={input} id="command-query" value={query} onChange={e => setQuery(e.target.value)} placeholder="Type a name" autoComplete="off" />
          </form>
          <nav aria-label="Search results">
            {groups.map(({ title, links }) => (
              <section key={title} aria-label={title}>
                <h3>{title}</h3>
                {links.map(({ label, href }) => <a key={href} href={href} data-no-transition onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); setOpen(false); window.location.assign(href) }}>{label}</a>)}
              </section>
            ))}
            {!first && <p>Nothing matches. Try a shorter word.</p>}
          </nav>
        </div>
      </div>
    )}
  </>
}
