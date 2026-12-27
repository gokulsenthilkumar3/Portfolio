'use client'

import { usePathname } from 'next/navigation'
import { ExperienceShell } from '@/components/portfolio/ExperienceShell'
import { EditorialIndexHeader } from '@/components/portfolio/designs/EditorialIndexHeader'

/** Public-only motion and navigation chrome. Admin has its own focused shell. */
export function PublicChrome() {
  const pathname = usePathname()
  if (pathname?.startsWith('/admin')) return null
  return (
    <>
      <ExperienceShell />
      <EditorialIndexHeader />
    </>
  )
}
