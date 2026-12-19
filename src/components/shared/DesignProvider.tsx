'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type PortfolioDesign = 'cinematic' | 'grid' | 'editorial'

export interface DesignOption {
  id: PortfolioDesign
  label: string
  shortLabel: string
  description: string
  swatch: string
  themeColor: string
}

export const DESIGN_OPTIONS: DesignOption[] = [
  {
    id: 'cinematic',
    label: 'Obsidian Gold',
    shortLabel: 'Obsidian',
    description: 'Cinematic dark experience with 3D motion',
    swatch: '#d4a853',
    themeColor: '#080808',
  },
  {
    id: 'grid',
    label: 'Systems Grid',
    shortLabel: 'Grid',
    description: 'Dark engineering bento & telemetry grid',
    swatch: '#5b5ceb',
    themeColor: '#0b0c10',
  },
  {
    id: 'editorial',
    label: 'Editorial Index',
    shortLabel: 'Editorial',
    description: 'Warm archival paper & Swiss spec index',
    swatch: '#c85232',
    themeColor: '#f5f2eb',
  },
]

const STORAGE_KEY = 'portfolio_design_v1'

function isValidDesign(value: string | null): value is PortfolioDesign {
  return value === 'cinematic' || value === 'grid' || value === 'editorial'
}

interface DesignContextValue {
  design: PortfolioDesign
  setDesign: (next: PortfolioDesign) => void
}

const DesignContext = createContext<DesignContextValue>({
  design: 'cinematic',
  setDesign: () => {},
})

export function DesignProvider({ children }: { children: React.ReactNode }) {
  const [design, setDesignState] = useState<PortfolioDesign>('cinematic')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const queryDesign = params.get('design')
    if (isValidDesign(queryDesign)) {
      setDesignState(queryDesign)
      try {
        localStorage.setItem(STORAGE_KEY, queryDesign)
      } catch {}
      return
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (isValidDesign(saved)) setDesignState(saved)
    } catch {}
  }, [])

  useEffect(() => {
    document.documentElement.dataset.design = design
    const option = DESIGN_OPTIONS.find((item) => item.id === design)
    if (option) {
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        meta.setAttribute('content', option.themeColor)
      })
    }
    if (design === 'cinematic') {
      document.documentElement.classList.add('dark')
      document.documentElement.dataset.theme = 'dark'
    } else if (design === 'grid') {
      document.documentElement.classList.add('dark')
      document.documentElement.dataset.theme = 'dark'
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.dataset.theme = 'light'
    }
  }, [design])

  const setDesign = useCallback((next: PortfolioDesign) => {
    setDesignState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {}
    if (window.location.pathname === '/') {
      if (window.__portfolioLenis) {
        window.__portfolioLenis.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
    }
  }, [])

  return <DesignContext.Provider value={{ design, setDesign }}>{children}</DesignContext.Provider>
}

export function useDesign() {
  return useContext(DesignContext)
}
