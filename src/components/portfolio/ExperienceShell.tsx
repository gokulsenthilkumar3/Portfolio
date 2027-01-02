'use client'

import Lenis from 'lenis'
import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

declare global {
  interface Window {
    __portfolioLenis?: Lenis
  }
}

function SmoothScrollRuntime() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduced || coarse) return

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
    })

    window.__portfolioLenis = lenis

    const onLenisScroll = (event: { velocity: number; direction: number }) => {
      const velocity = Math.max(-12, Math.min(12, event.velocity))
      document.documentElement.style.setProperty('--scroll-velocity', velocity.toFixed(3))
      document.documentElement.dataset.scrollDirection = event.direction >= 0 ? 'down' : 'up'
      ScrollTrigger.update()
    }

    const update = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', onLenisScroll)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      if (!anchor || event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return
      const target = document.querySelector<HTMLElement>(url.hash)
      if (!target) return

      event.preventDefault()
      // Keep the URL (including search params) and browser history in sync,
      // then give keyboard and screen-reader users a clear destination.
      history.pushState(history.state, '', `${url.pathname}${url.search}${url.hash}`)
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
      lenis.scrollTo(target, { duration: 1.35, offset: 0 })
    }

    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      gsap.ticker.remove(update)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      delete window.__portfolioLenis
      document.documentElement.style.removeProperty('--scroll-velocity')
    }
  }, [])

  return null
}

function PageTransition() {
  const orbRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const covering = useRef(false)

  useEffect(() => {
    const orb = orbRef.current
    if (!orb || !covering.current) return

    gsap.to(orb, {
      opacity: 0,
      duration: 0.42,
      delay: 0.08,
      ease: 'power2.out',
      onComplete: () => {
        covering.current = false
        gsap.set(orb, { display: 'none', scale: 0, opacity: 1 })
      },
    })
  }, [pathname])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      const orb = orbRef.current
      if (!anchor || !orb || anchor.target || anchor.hasAttribute('download') || anchor.dataset.noTransition !== undefined) return

      const url = new URL(anchor.href, window.location.href)
      const current = new URL(window.location.href)
      if (url.origin !== current.origin || (url.pathname === current.pathname && url.hash)) return
      if (url.pathname === current.pathname && url.search === current.search) return

      event.preventDefault()
      const farX = Math.max(event.clientX, window.innerWidth - event.clientX)
      const farY = Math.max(event.clientY, window.innerHeight - event.clientY)
      const scale = Math.hypot(farX, farY) / 50 + 0.5
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      covering.current = true
      gsap.set(orb, { display: 'block', x: event.clientX, y: event.clientY, scale: 0, opacity: 1, backgroundColor: getComputedStyle(document.documentElement).backgroundColor })
      gsap.to(orb, {
        scale,
        duration: reduced ? 0.16 : 0.62,
        ease: 'power4.inOut',
        onComplete: () => router.push(`${url.pathname}${url.search}${url.hash}`),
      })
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [router])

  return <div ref={orbRef} className="page-transition-orb" aria-hidden="true" />
}

export function ExperienceShell() {
  return (
    <>
      <SmoothScrollRuntime />
      <PageTransition />
    </>
  )
}
