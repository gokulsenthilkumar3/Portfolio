import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { isAdminRequest } from '@/lib/admin/auth'
import { appendHistory, readPortfolioData, readPublishedData, writePublishedData } from '@/lib/admin/storage'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { parsePortfolioData } from '@/lib/portfolio-content'
import { changedSections } from '@/lib/portfolio-diff'

// Publishes the admin draft. Requires an admin session and writes through the
// storage layer (KV in production) — never to source files. Each publish is
// recorded in version history so any earlier live version can be restored.

const NoteSchema = z.string().trim().max(120).optional()

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > 1_500_000) {
      return NextResponse.json({ error: 'Payload is too large' }, { status: 413 })
    }
    const rawData = await request.json()
    const note = NoteSchema.parse(request.headers.get('x-publish-note') ? decodeURIComponent(request.headers.get('x-publish-note')!) : undefined)
    const parsed = parsePortfolioData(rawData)
    const previous = await getPublishedPortfolio()
    const draft = await readPortfolioData()
    // With no draft this compares against the live content, so a stale tab
    // cannot bring back a draft that was discarded elsewhere.
    const server = parsePortfolioData({ ...previous, ...draft })
    if (JSON.stringify(server) !== JSON.stringify(parsed)) {
      return NextResponse.json({ error: 'The server draft differs from this tab. Reload the editor before publishing.' }, { status: 409 })
    }
    await writePublishedData(parsed as unknown as Record<string, unknown>)
    const verified = await readPublishedData()
    if (!verified || JSON.stringify(parsePortfolioData(verified)) !== JSON.stringify(parsed)) {
      throw new Error('Published content could not be verified after saving')
    }
    const sections = changedSections(previous as unknown as Record<string, unknown>, parsed as unknown as Record<string, unknown>)
    const version = await appendHistory({ kind: 'publish', sections, note }, parsed as unknown as Record<string, unknown>)
      .catch(error => { console.error('[history] publish snapshot failed', error); return null })
    return NextResponse.json({ success: true, version: version?.id ?? null, sections }, { status: 200 })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid portfolio content' }, { status: 400 })
    }
    console.error('Error saving portfolio data:', err)
    const message = err instanceof Error ? err.message : 'unknown'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
