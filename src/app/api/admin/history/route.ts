import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { isAdminRequest } from '@/lib/admin/auth'
import { appendHistory, listHistory, readHistoryEntry, readPortfolioData, storageMode, writePortfolioData } from '@/lib/admin/storage'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { parsePortfolioData } from '@/lib/portfolio-content'
import { changedSections } from '@/lib/portfolio-diff'

// Version history for the admin draft.
//   GET                → list of versions (metadata only)
//   GET ?id=<id>       → one version including its full content
//   POST {action:'checkpoint', note} → save the current draft as a named version
//   POST {action:'restore', id}      → load a version into the draft (not live
//                                       until published); the current draft is
//                                       snapshotted first so restore is undoable

const ActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('checkpoint'), note: z.string().trim().min(1, 'Name the version').max(120) }),
  z.object({ action: z.literal('restore'), id: z.string().regex(/^[a-z0-9-]+$/i) }),
])

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

async function currentDraft() {
  const published = await getPublishedPortfolio() as unknown as Record<string, unknown>
  const draft = await readPortfolioData()
  return { published, merged: { ...published, ...draft } }
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()
  try {
    const id = request.nextUrl.searchParams.get('id')
    if (id) {
      const entry = await readHistoryEntry(id)
      return entry ? NextResponse.json(entry) : NextResponse.json({ error: 'Version not found' }, { status: 404 })
    }
    return NextResponse.json({ versions: await listHistory(), storage: storageMode() })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()
  try {
    const action = ActionSchema.parse(await request.json())
    const { published, merged } = await currentDraft()

    if (action.action === 'checkpoint') {
      const version = await appendHistory({ kind: 'checkpoint', note: action.note, sections: changedSections(published, merged) }, merged)
      return NextResponse.json({ success: true, version })
    }

    const entry = await readHistoryEntry(action.id)
    if (!entry) return NextResponse.json({ error: 'Version not found' }, { status: 404 })
    // Validate against the current schema: an old snapshot may predate a field.
    const restored = parsePortfolioData(entry.data) as unknown as Record<string, unknown>
    const pending = changedSections(published, merged)
    if (pending.length) {
      await appendHistory({ kind: 'before-restore', sections: pending, note: 'Draft before restoring an earlier version' }, merged)
    }
    await writePortfolioData(restored)
    return NextResponse.json({ success: true, sections: changedSections(published, restored) })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || 'Invalid request' }, { status: 400 })
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 })
  }
}
