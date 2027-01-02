import type { PageLink } from '@/lib/site-pages'

const clean = (value: string) => value.toLowerCase().replace(/\.[a-z]{2,4}$/, '').replace(/[^a-z0-9]/g, '')

/** How many letters must change to turn one word into the other. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

/** The page a mistyped address most likely meant, or nothing when no page is close. */
export function closestPage(path: string, pages: PageLink[]): PageLink | undefined {
  const typed = clean(path.split('/').filter(Boolean).pop() || '').slice(0, 60)
  if (typed.length < 3) return undefined
  let best: { page: PageLink; score: number } | undefined
  for (const page of pages) {
    for (const name of [page.label, page.href.split(/[/#]/).filter(Boolean).pop() || ''].map(clean)) {
      if (name.length < 2) continue
      const contains = name.length > 3 && typed.length > 3 && (typed.includes(name) || name.includes(typed))
      const score = contains ? 0.1 : distance(typed, name) / Math.max(typed.length, name.length)
      if (score <= 0.34 && (!best || score < best.score)) best = { page, score }
    }
  }
  return best?.page
}
