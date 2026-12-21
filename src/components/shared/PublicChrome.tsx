'use client'

import { usePathname } from 'next/navigation'
import { ExperienceShell } from '@/components/portfolio/ExperienceShell'
import { SystemsGridHeader } from '@/components/portfolio/designs/SystemsGridHeader'
import { EditorialIndexHeader } from '@/components/portfolio/designs/EditorialIndexHeader'
import { useDesign } from '@/components/shared/DesignProvider'
import { Navigation } from '@/components/shared/Navigation'

/** Public-only motion and navigation chrome. Admin has its own focused shell. */
export function PublicChrome() {
  const pathname = usePathname()
  const { design } = useDesign()

  if (pathname?.startsWith('/admin')) return null

  return (
    <>
      <ExperienceShell />
      {design === 'grid' && <div className="sg-grid-backdrop" aria-hidden="true" />}
      {design === 'grid' && <SystemsGridHeader />}
      {design === 'editorial' && <EditorialIndexHeader />}
      {design === 'cinematic' && <Navigation />}
    </>
  )
}
