import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { isAdminRequest } from '@/lib/admin/auth'
import { appendHistory, clearPortfolioDraft, listHistory, readPortfolioData, updatePortfolioSection } from '@/lib/admin/storage'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { parsePortfolioData } from '@/lib/portfolio-content'
import { changedSections } from '@/lib/portfolio-diff'

const SectionSchema = z.enum([
  'personal', 'stats', 'projects', 'skills', 'experiences',
  'socialLinks', 'seo', 'blog', 'microblogs', 'education', 'certifications', 'about', 'extras'
])

const PayloadSchema = z.object({
  section: SectionSchema,
  data: z.unknown()
})

/** A draft snapshot is taken automatically at most this often while editing. */
const AUTOSAVE_INTERVAL_MS = 10 * 60 * 1000

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

function errorResponse(error: unknown) {
  if (error instanceof z.ZodError) {
    return NextResponse.json({ error: error.issues.map(i => i.path.join('.') + ': ' + i.message).join('; ') }, { status: 400 })
  }
  // Surface the real reason (e.g. "no KV configured") instead of a generic 500.
  const message = error instanceof Error ? error.message : 'Server error'
  return NextResponse.json({ error: message }, { status: 500 })
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()

  const [storedData, published] = await Promise.all([readPortfolioData(), getPublishedPortfolio()])
  const merged = { ...published, ...storedData }
  const hasUnpublishedDraft = changedSections(published as unknown as Record<string, unknown>, merged).length > 0

  return NextResponse.json(merged, { headers: { 'X-Portfolio-Has-Draft': String(hasUnpublishedDraft) } })
}

/** Snapshot the current draft before the first edit of an editing session. */
async function autosaveIfDue(draft: Record<string, unknown>, published: Record<string, unknown>) {
  if (!Object.keys(draft).length) return
  const merged = { ...published, ...draft }
  const sections = changedSections(published, merged)
  if (!sections.length) return
  const [latest] = await listHistory()
  if (latest && Date.now() - Date.parse(latest.createdAt) < AUTOSAVE_INTERVAL_MS) return
  await appendHistory({ kind: 'autosave', sections }, merged)
}

export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()

  try {
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > 1_500_000) {
      return NextResponse.json({ error: 'Payload is too large' }, { status: 413 })
    }
    const parsed = PayloadSchema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload schema' }, { status: 400 })
    }

    const { section, data } = parsed.data
    if (data === null || data === undefined) {
      return NextResponse.json({ error: 'Missing data' }, { status: 400 })
    }

    const published = await getPublishedPortfolio() as unknown as Record<string, unknown>
    const draft = await readPortfolioData()
    const validated = parsePortfolioData({ ...published, ...draft, [section]: data })
    // History is a convenience: never block a draft save because of it.
    await autosaveIfDue(draft, published).catch(error => console.error('[history] autosave failed', error))
    await updatePortfolioSection(section, validated[section])
    return NextResponse.json({ success: true })
  } catch (error) {
    return errorResponse(error)
  }
}

/** Discard the unpublished draft. It is kept in history so it can be restored. */
export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()

  try {
    const draft = await readPortfolioData()
    const published = await getPublishedPortfolio() as unknown as Record<string, unknown>
    const merged = { ...published, ...draft }
    const sections = changedSections(published, merged)
    if (sections.length) {
      await appendHistory({ kind: 'discarded', sections, note: 'Draft discarded' }, merged)
    }
    await clearPortfolioDraft()
    return NextResponse.json({ success: true, discarded: sections })
  } catch (error) {
    return errorResponse(error)
  }
}
