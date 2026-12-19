import type { Project, SiteConfig, Skill } from '@/lib/types/portfolio'

export interface StatMetric {
  label: string
  value: number
  suffix: string
  duration?: number
  source?: string
}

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

export function getShortIdentity(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part, index) => (index === 0 ? part : part[0]))
    .join(' ')
}

export function getShortLocation(location: string): string {
  const parts = location.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length >= 2) return `${parts[0]}, ${parts[parts.length - 1] === 'India' ? 'IN' : parts[parts.length - 1]}`
  return parts[0] || location
}

export function getCareerStartYear(careerStart?: string): string {
  if (!careerStart) return '2023'
  const year = new Date(careerStart).getUTCFullYear()
  return Number.isFinite(year) ? String(year) : '2023'
}

export function groupSkillsByDomain(skills: Skill[]) {
  return {
    testing: skills.filter((s) => s.category === 'testing'),
    frontend: skills.filter((s) => s.category === 'frontend'),
    backend: skills.filter((s) => s.category === 'backend'),
    delivery: skills.filter((s) => ['devops', 'tools', 'design', 'soft-skills'].includes(s.category)),
  }
}
