'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Bookmark, GitCompare, History, Loader2, RotateCcw, Rocket, Save, Trash2, Undo2 } from 'lucide-react'
import { buildApiPath, useAdmin } from '../AdminProvider'
import { fieldChanges, sectionLabel, type FieldChange } from '@/lib/portfolio-diff'

type Kind = 'publish' | 'checkpoint' | 'autosave' | 'before-restore' | 'discarded'

interface VersionMeta {
  id: string
  createdAt: string
  kind: Kind
  note?: string
  sections: string[]
  bytes: number
}

const KIND_META: Record<Kind, { label: string; icon: typeof Rocket; tone: string }> = {
  publish: { label: 'Published', icon: Rocket, tone: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20' },
  checkpoint: { label: 'Named version', icon: Bookmark, tone: 'text-blue-300 bg-blue-500/10 border-blue-500/20' },
  autosave: { label: 'Auto-saved draft', icon: Save, tone: 'text-gray-300 bg-white/5 border-white/10' },
  'before-restore': { label: 'Before restore', icon: Undo2, tone: 'text-amber-300 bg-amber-500/10 border-amber-500/20' },
  discarded: { label: 'Discarded draft', icon: Trash2, tone: 'text-red-300 bg-red-500/10 border-red-500/20' },
}

function relativeTime(iso: string): string {
  const seconds = Math.round((Date.now() - Date.parse(iso)) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return days < 30 ? `${days} d ago` : new Date(iso).toLocaleDateString()
}

function dayLabel(iso: string): string {
  const date = new Date(iso)
  const today = new Date()
  const yesterday = new Date(Date.now() - 86_400_000)
  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

function SectionChips({ sections }: { sections: string[] }) {
  if (!sections.length) return <span className="text-[10px] text-gray-500">No content changes</span>
  return (
    <div className="flex flex-wrap gap-1">
      {sections.map(section => (
        <span key={section} className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-gray-300">{sectionLabel(section)}</span>
      ))}
    </div>
  )
}

function ChangeList({ changes }: { changes: FieldChange[] }) {
  if (!changes.length) return <p className="text-[11px] text-gray-400">This version matches your current draft.</p>
  return (
    <ul className="space-y-1.5" aria-label="Differences from the current draft">
      {changes.map(change => (
        <li key={change.path + change.type} className="rounded-lg border border-white/5 bg-black/20 p-2 text-[10px] leading-relaxed">
          <p className="font-mono text-gray-400 break-all">{change.path || '(root)'}</p>
          {change.before !== undefined && <p className="mt-0.5 break-words text-red-300/90"><span aria-hidden="true">− </span><span className="sr-only">In this version: </span>{change.before || '(empty)'}</p>}
          {change.after !== undefined && <p className="mt-0.5 break-words text-emerald-300/90"><span aria-hidden="true">+ </span><span className="sr-only">In your draft: </span>{change.after || '(empty)'}</p>}
        </li>
      ))}
    </ul>
  )
}

export function HistoryEditor() {
  const { portfolioData, hasUnsavedChanges, isSaving, discardDraft, restoreVersion, saveCheckpoint, historyRevision } = useAdmin()
  const [versions, setVersions] = useState<VersionMeta[] | null>(null)
  const [storage, setStorage] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [comparing, setComparing] = useState<{ id: string; changes: FieldChange[] | null } | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch(buildApiPath('/api/admin/history'), { cache: 'no-store' })
      const body = await res.json()
      if (!res.ok) throw new Error(body?.error || 'Could not load history')
      setVersions(body.versions)
      setStorage(body.storage)
      setError(null)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load history')
      setVersions([])
    }
  }, [])

  useEffect(() => { load() }, [load, historyRevision])

  const compare = async (id: string) => {
    if (comparing?.id === id) { setComparing(null); return }
    setComparing({ id, changes: null })
    try {
      const res = await fetch(buildApiPath(`/api/admin/history?id=${encodeURIComponent(id)}`), { cache: 'no-store' })
      const entry = await res.json()
      if (!res.ok) throw new Error(entry?.error || 'Could not load version')
      // Read as "what restoring would change": version → current draft.
      setComparing({ id, changes: fieldChanges(entry.data, portfolioData as unknown as Record<string, unknown>) })
    } catch (compareError) {
      setComparing(null)
      setError(compareError instanceof Error ? compareError.message : 'Could not load version')
    }
  }

  const restore = async (version: VersionMeta) => {
    const when = new Date(version.createdAt).toLocaleString()
    if (!window.confirm(`Replace your current draft with the version from ${when}?\n\nYour current draft is saved in History first, and nothing goes live until you publish.`)) return
    if (await restoreVersion(version.id)) setComparing(null)
  }

  const discard = async () => {
    if (!window.confirm('Discard all unpublished changes and go back to the live version?\n\nThe discarded draft is kept in History.')) return
    await discardDraft()
  }

  const checkpoint = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!note.trim()) return
    if (await saveCheckpoint(note.trim())) setNote('')
  }

  const groups = useMemo(() => {
    const result: { day: string; items: VersionMeta[] }[] = []
    for (const version of versions ?? []) {
      const day = dayLabel(version.createdAt)
      const group = result.at(-1)
      if (group?.day === day) group.items.push(version)
      else result.push({ day, items: [version] })
    }
    return result
  }, [versions])

  const lastPublished = versions?.find(version => version.kind === 'publish')

  return (
    <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4" aria-labelledby="draft-status-title">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="draft-status-title" className="text-sm font-bold text-white">Current draft</h3>
            <p className="mt-0.5 text-[11px] text-gray-400">
              {hasUnsavedChanges ? 'You have changes that are not live yet.' : 'Your draft matches the live site.'}
              {lastPublished && <> Last published {relativeTime(lastPublished.createdAt)}.</>}
            </p>
          </div>
          <button
            type="button"
            onClick={discard}
            disabled={!hasUnsavedChanges || isSaving}
            className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-red-500/20 px-2.5 text-[11px] font-medium text-red-300 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={12} aria-hidden="true" /> Discard draft
          </button>
        </div>
        <form onSubmit={checkpoint} className="flex gap-2">
          <label htmlFor="version-note" className="sr-only">Version name</label>
          <input
            id="version-note"
            value={note}
            onChange={event => setNote(event.target.value)}
            maxLength={120}
            placeholder="Name this version, e.g. Before redesign"
            className="min-h-9 flex-1 rounded-lg border border-white/10 bg-black/20 px-2.5 text-xs text-white outline-none transition-colors focus:border-blue-500/50"
          />
          <button type="submit" disabled={!note.trim() || isSaving} className="flex min-h-9 items-center gap-1.5 rounded-lg bg-blue-500/20 px-3 text-[11px] font-semibold text-blue-200 transition-colors hover:bg-blue-500/30 disabled:opacity-40">
            <Bookmark size={12} aria-hidden="true" /> Save version
          </button>
        </form>
        <p className="text-[10px] text-gray-500">Drafts are also saved automatically every 10 minutes while you edit, and every publish is kept. The newest 40 versions are stored.</p>
      </section>

      {storage === 'none' && (
        <p className="flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] text-amber-200" role="status">
          <AlertTriangle size={14} className="shrink-0" aria-hidden="true" />
          Storage is not configured on this server, so history cannot be saved. Add the Upstash Redis integration in Vercel.
        </p>
      )}
      {error && <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-[11px] text-red-200" role="alert">{error}</p>}

      <section aria-labelledby="history-title" className="space-y-3">
        <h3 id="history-title" className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
          <History size={13} aria-hidden="true" /> Version history
        </h3>
        {versions === null && <p className="flex items-center gap-2 text-[11px] text-gray-400"><Loader2 size={12} className="animate-spin" aria-hidden="true" /> Loading versions…</p>}
        {versions?.length === 0 && !error && <p className="text-[11px] text-gray-400">No versions yet. Publish or save a named version to start the history.</p>}
        {groups.map(group => (
          <div key={group.day} className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">{group.day}</p>
            <ol className="relative space-y-2 border-l border-white/10 pl-4">
              {group.items.map(version => {
                const meta = KIND_META[version.kind] ?? KIND_META.autosave
                const Icon = meta.icon
                const open = comparing?.id === version.id
                return (
                  <li key={version.id} className="relative rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <span className="absolute -left-[22px] top-4 h-2.5 w-2.5 rounded-full border-2 border-[#0f1428] bg-blue-400" aria-hidden="true" />
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${meta.tone}`}>
                            <Icon size={10} aria-hidden="true" /> {meta.label}
                          </span>
                          <time dateTime={version.createdAt} title={new Date(version.createdAt).toLocaleString()} className="text-[10px] text-gray-400">
                            {new Date(version.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {relativeTime(version.createdAt)}
                          </time>
                        </div>
                        {version.note && <p className="text-xs font-medium text-white">{version.note}</p>}
                        <SectionChips sections={version.sections} />
                      </div>
                    </div>
                    <div className="mt-2 flex gap-1.5">
                      <button type="button" onClick={() => compare(version.id)} aria-expanded={open} className="flex min-h-8 items-center gap-1 rounded-lg border border-white/10 px-2 text-[10px] text-gray-300 transition-colors hover:bg-white/5">
                        <GitCompare size={11} aria-hidden="true" /> {open ? 'Hide changes' : 'Compare with draft'}
                      </button>
                      <button type="button" onClick={() => restore(version)} disabled={isSaving} className="flex min-h-8 items-center gap-1 rounded-lg border border-white/10 px-2 text-[10px] text-gray-300 transition-colors hover:bg-white/5 disabled:opacity-40">
                        <RotateCcw size={11} aria-hidden="true" /> Restore to draft
                      </button>
                    </div>
                    {open && (
                      <div className="mt-3">
                        {comparing.changes === null
                          ? <p className="flex items-center gap-2 text-[11px] text-gray-400"><Loader2 size={12} className="animate-spin" aria-hidden="true" /> Comparing…</p>
                          : <ChangeList changes={comparing.changes} />}
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </section>
    </div>
  )
}
