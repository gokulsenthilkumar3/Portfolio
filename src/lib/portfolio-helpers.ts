import type { Certification, Experience, Project, SiteConfig } from '@/lib/types/portfolio'

export interface AvailabilityDisplay {
  shortLabel: string
  heroLabel: string
  editorialLabel: string
  isAvailable: boolean
}

const AVAILABILITY_MAP: Record<SiteConfig['availability'], AvailabilityDisplay> = {
  available: {
    shortLabel: 'Available for projects',
    heroLabel: 'Open to conversations',
    editorialLabel: 'AVAILABLE FOR PROJECTS & ROLES',
    isAvailable: true,
  },
  'open-to-offers': {
    shortLabel: 'Open to select offers',
    heroLabel: 'Open to conversations',
    editorialLabel: 'OPEN TO SELECT OPPORTUNITIES',
    isAvailable: true,
  },
  busy: {
    shortLabel: 'Focused on current work',
    heroLabel: 'Focused on current work',
    editorialLabel: 'FOCUSED ON CURRENT WORK // OPEN TO NOTES',
    isAvailable: false,
  },
}

export function getAvailabilityDisplay(availability: SiteConfig['availability']): AvailabilityDisplay {
  return AVAILABILITY_MAP[availability] ?? AVAILABILITY_MAP.busy
}

export function parseEmphasizedHeading(raw = ''): { before: string; emphasis: string; after: string } | null {
  const match = raw.match(/^([\s\S]*?)<em>([\s\S]*?)<\/em>([\s\S]*)$/)
  if (!match) return null
  return { before: match[1], emphasis: match[2], after: match[3] }
}

export function formatExperiencePeriod(start?: string, end?: string, present?: boolean): string {
  const formatDate = (value?: string) => {
    if (!value) return 'Present'
    const parsed = new Date(value)
    if (Number.isNaN(parsed.getTime())) return value
    return parsed.toLocaleDateString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' })
  }
  return `${formatDate(start)} — ${present || !end ? 'Present' : formatDate(end)}`
}

export function getProjectYear(project: Project): string {
  if (!project.date) return '—'
  const year = new Date(project.date).getUTCFullYear()
  return Number.isFinite(year) ? String(year) : '—'
}

export function getProjectTechnologies(project: Project): string[] {
  return project.technologies || project.tech || []
}

/** Projects shown first as selected work. Falls back to the first four if none are marked. */
export function getFeaturedProjects(projects: Project[]): Project[] {
  const current = projects.filter((project) => project.kind !== 'research')
  const featured = current.filter((project) => project.featured)
  return featured.length ? featured : current.slice(0, 4)
}

/** e.g. "Oct 2025 · Valid until Oct 2026". After the expiry month only "Issued Oct 2025" is shown. */
export function formatCertificationDates(cert: Certification, now = new Date()): string {
  const parts = cert.issued ? [cert.issued] : []
  if (cert.expires) {
    const expiry = new Date(`1 ${cert.expires} UTC`)
    const expired = !Number.isNaN(expiry.getTime()) && now.getTime() >= Date.UTC(expiry.getUTCFullYear(), expiry.getUTCMonth() + 1, 1)
    if (expired) return cert.issued ? `Issued ${cert.issued}` : ''
    parts.push(`Valid until ${cert.expires}`)
  }
  return parts.join(' · ')
}

export function getShortIdentity(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part, index) => (index === 0 ? part : part[0]))
    .join(' ')
}

/** Newest start date first. Entries without a date go last. */
export function sortByNewest(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
}

export function formatMonth(date?: string): string {
  const parsed = new Date(date || '')
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleDateString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export function getProjectStage(project: Project): string {
  if (project.stage) return project.stage
  return project.status === 'planned' ? 'Planned' : project.status === 'completed' ? 'Completed' : 'In development'
}

type Period = Experience['period']

/** Whole months worked. Overlapping jobs count once and gaps between jobs are not counted. */
export function countMonths(periods: Period[], now = new Date()): number {
  const spans = periods.map(({ start, end, present }) => {
    const last = present || !end ? now : new Date(end)
    return [Date.parse(start), Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate() + 1)]
  }).filter(([from, to]) => to > from).sort((a, b) => a[0] - b[0])
  const merged: number[][] = []
  for (const [from, to] of spans) {
    const previous = merged.at(-1)
    if (previous && from <= previous[1]) previous[1] = Math.max(previous[1], to)
    else merged.push([from, to])
  }
  return merged.reduce((total, [from, to]) => {
    const a = new Date(from), b = new Date(to)
    return total + (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth() - (b.getUTCDate() < a.getUTCDate() ? 1 : 0)
  }, 0)
}

/** "Tamil (native), English (professional), Spanish, German and Japanese (beginner)" */
export function formatLanguages(languages: { name: string; proficiency: string }[]): string {
  const levels = [...new Set(languages.map((language) => language.proficiency))]
  return levels.map((level) => {
    const names = languages.filter((language) => language.proficiency === level).map((language) => language.name)
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
    return `${list} (${level.toLowerCase()})`
  }).join(', ')
}

export function formatDuration(months: number): string {
  const part = (count: number, unit: string) => count > 0 ? `${count} ${unit}${count === 1 ? '' : 's'}` : ''
  return [part(Math.floor(months / 12), 'year'), part(months % 12, 'month')].filter(Boolean).join(' ') || 'Less than a month'
}
