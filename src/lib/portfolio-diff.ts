// Pure helpers for comparing two portfolio snapshots. Shared by the server
// (history summaries) and the admin History tab (field-level comparison).

export interface FieldChange {
  path: string
  type: 'added' | 'removed' | 'changed'
  before?: string
  after?: string
}

const SECTION_LABELS: Record<string, string> = {
  personal: 'Personal',
  about: 'Landing text',
  stats: 'Stats',
  projects: 'Projects',
  skills: 'Skills',
  experiences: 'Experience',
  education: 'Education',
  certifications: 'Certifications',
  socialLinks: 'Social links',
  seo: 'SEO',
  blog: 'Blog',
  microblogs: 'Short notes',
  extras: 'Pages',
}

export function sectionLabel(section: string): string {
  return SECTION_LABELS[section] ?? section
}

/** JSON with object keys sorted, so key order never counts as a change. */
export function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_key, item) => item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(key => [key, (item as Record<string, unknown>)[key]]))
    : item)
}

/** Top-level sections whose content differs between two snapshots. */
export function changedSections(before: Record<string, unknown> | null | undefined, after: Record<string, unknown> | null | undefined): string[] {
  const a = before ?? {}
  const b = after ?? {}
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  return [...keys].filter(key => stableStringify(a[key]) !== stableStringify(b[key])).sort()
}

function preview(value: unknown): string {
  if (value === undefined) return ''
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  return text.length > 140 ? text.slice(0, 137) + '…' : text
}

/** Arrays of records are matched by id/slug so reordering is not a change. */
function keyOf(item: unknown, index: number): string {
  if (item && typeof item === 'object') {
    const record = item as Record<string, unknown>
    const key = record.id ?? record.slug ?? record.name ?? record.label
    if (typeof key === 'string' || typeof key === 'number') return String(key)
  }
  return `#${index}`
}

function walk(before: unknown, after: unknown, path: string, out: FieldChange[], limit: number) {
  if (out.length >= limit) return
  if (stableStringify(before) === stableStringify(after)) return
  if (before === undefined) { out.push({ path, type: 'added', after: preview(after) }); return }
  if (after === undefined) { out.push({ path, type: 'removed', before: preview(before) }); return }

  if (Array.isArray(before) && Array.isArray(after)) {
    const objectItems = [...before, ...after].every(item => item && typeof item === 'object')
    if (!objectItems) { out.push({ path, type: 'changed', before: preview(before), after: preview(after) }); return }
    const left = new Map(before.map((item, index) => [keyOf(item, index), item]))
    const right = new Map(after.map((item, index) => [keyOf(item, index), item]))
    for (const key of new Set([...left.keys(), ...right.keys()])) {
      walk(left.get(key), right.get(key), `${path}[${key}]`, out, limit)
    }
    return
  }

  if (before && after && typeof before === 'object' && typeof after === 'object' && !Array.isArray(before) && !Array.isArray(after)) {
    const a = before as Record<string, unknown>
    const b = after as Record<string, unknown>
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      walk(a[key], b[key], path ? `${path}.${key}` : key, out, limit)
    }
    return
  }

  out.push({ path, type: 'changed', before: preview(before), after: preview(after) })
}

/** Field-level differences, capped so a large rewrite stays readable. */
export function fieldChanges(before: Record<string, unknown>, after: Record<string, unknown>, limit = 60): FieldChange[] {
  const out: FieldChange[] = []
  walk(before, after, '', out, limit)
  return out
}
