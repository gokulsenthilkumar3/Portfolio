'use client'

import { createContext, useContext, useEffect, useState } from 'react'

export type PortfolioDesign = 'cinematic' | 'grid' | 'editorial'

/** Editorial is the public theme. The other two stay available only through ?design=grid or ?design=cinematic. */
export const DEFAULT_DESIGN: PortfolioDesign = 'editorial'

const THEME_COLORS: Record<PortfolioDesign, string> = { cinematic: '#080808', grid: '#0b0c10', editorial: '#f5f2eb' }

// Kept for the browser tab only, so a preview never becomes someone's permanent theme.
const STORAGE_KEY = 'portfolio_design_preview'

function isValidDesign(value: string | null): value is PortfolioDesign {
  return value === 'cinematic' || value === 'grid' || value === 'editorial'
}

const DesignContext = createContext<PortfolioDesign>(DEFAULT_DESIGN)

export function DesignProvider({ children }: { children: React.ReactNode }) {
  const [design, setDesign] = useState<PortfolioDesign>(DEFAULT_DESIGN)

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('design')
    try {
      if (isValidDesign(requested)) sessionStorage.setItem(STORAGE_KEY, requested)
      const preview = isValidDesign(requested) ? requested : sessionStorage.getItem(STORAGE_KEY)
      if (isValidDesign(preview)) setDesign(preview)
    } catch {
      if (isValidDesign(requested)) setDesign(requested)
    }
  }, [])

  useEffect(() => {
    const dark = design !== 'editorial'
    document.documentElement.dataset.design = design
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', dark)
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', THEME_COLORS[design]))
  }, [design])

  return <DesignContext.Provider value={design}>{children}</DesignContext.Provider>
}

export function useDesign() {
  return { design: useContext(DesignContext) }
}
