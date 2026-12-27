'use client'

import { useEffect } from 'react'

/**
 * Makes every link to a section of the current page scroll there on every click.
 * The router ignores a link whose #section is already in the address, for
 * example after a refresh or when the same menu item is clicked twice.
 */
export function useSectionLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]')
      if (!anchor || (anchor.target && anchor.target !== '_self')) return
      const url = new URL(anchor.href)
      const samePage = url.origin === location.origin && url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')
      const target = samePage && url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null
      if (!target) return

      event.preventDefault()
      if (location.hash !== url.hash) history.pushState(history.state, '', location.pathname + location.search + url.hash)
      // Give keyboard and screen-reader users the same destination.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' })
    }
    // Capture phase: runs before the router's own link handler.
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
}
