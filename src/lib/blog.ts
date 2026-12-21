import type { BlogPost } from '@/lib/types/portfolio'

// Shared blog rules. A post is public unless it is explicitly a draft, so
// posts saved before the status field existed stay visible.

export const isPublicPost = (post: BlogPost) => post.status !== 'draft'

export const postSlug = (post: BlogPost) => post.slug || post.id

function time(post: BlogPost): number {
  const value = Date.parse(post.date)
  return Number.isNaN(value) ? 0 : value
}

/** Public posts, newest first. */
export function publicPosts(posts: BlogPost[]): BlogPost[] {
  return posts.filter(isPublicPost).sort((a, b) => time(b) - time(a))
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function wordCount(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_|~-]/g, ' ')
  return text.split(/\s+/).filter(Boolean).length
}

/** About 220 words a minute, plus a little for code blocks. */
export function readingTime(markdown: string): string {
  const codeBlocks = (markdown.match(/```/g)?.length ?? 0) / 2
  const minutes = Math.max(1, Math.round(wordCount(markdown) / 220 + codeBlocks * 0.3))
  return `${minutes} min read`
}

export function formatPostDate(value: string): string {
  const parsed = Date.parse(value)
  if (Number.isNaN(parsed)) return value
  return new Date(parsed).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export interface Heading {
  depth: 2 | 3
  text: string
  id: string
}

/** Second- and third-level headings outside code fences, for a contents list. */
export function postHeadings(markdown: string): Heading[] {
  const headings: Heading[] = []
  const seen = new Map<string, number>()
  let fenced = false
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) { fenced = !fenced; continue }
    if (fenced) continue
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line)
    if (!match) continue
    const text = match[2].replace(/[*_`]/g, '')
    headings.push({ depth: match[1].length as 2 | 3, text, id: uniqueId(slugify(text) || 'section', seen) })
  }
  return headings
}

export function uniqueId(base: string, seen: Map<string, number>): string {
  const count = seen.get(base) ?? 0
  seen.set(base, count + 1)
  return count ? `${base}-${count}` : base
}

/** Previous (older) and next (newer) public posts around a slug. */
export function adjacentPosts(posts: BlogPost[], slug: string): { older?: BlogPost; newer?: BlogPost } {
  const list = publicPosts(posts)
  const index = list.findIndex(post => postSlug(post) === slug)
  if (index < 0) return {}
  return { newer: list[index - 1], older: list[index + 1] }
}
