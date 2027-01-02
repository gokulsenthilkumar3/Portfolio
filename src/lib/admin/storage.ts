import fs from 'fs'
import path from 'path'

// Persistence
// -----------------------------------------------------------------------
// Production uses Vercel KV / Upstash Redis through its REST API (no SDK).
// Serverless functions have no durable filesystem, so local JSON files are
// used ONLY outside production. In production without KV, writes throw
// instead of pretending to succeed.
//
// Setup (one-time): add the "Upstash Redis" (or Vercel KV) integration from
// the Vercel project's Storage tab. It populates KV_REST_API_URL and
// KV_REST_API_TOKEN.
const KV_URL = process.env.KV_REST_API_URL
const KV_TOKEN = process.env.KV_REST_API_TOKEN
const isProd = process.env.NODE_ENV === 'production'
const hasKv = () => Boolean(KV_URL && KV_TOKEN)

const KEYS = {
  draft: 'portfolio:data',
  published: 'portfolio:published',
  historyIndex: 'portfolio:history:index',
  history: (id: string) => `portfolio:history:${id}`,
  messages: 'portfolio:messages',
} as const

/** Local development data, one JSON file per key. Ignored by Git. */
export const LOCAL_DATA_DIR = path.join(process.cwd(), '.portfolio-data')

function localFileFor(key: string): string {
  return path.join(LOCAL_DATA_DIR, `${key.replace(/[^a-z0-9-]+/gi, '-')}.json`)
}

// Before version history, local data lived in two files in the project root.
const LEGACY_LOCAL_FILES: Array<[file: string, key: string]> = [
  ['.portfolio-admin-data.json', KEYS.draft],
  ['.portfolio-published-data.json', KEYS.published],
]

/** Move pre-history local files into LOCAL_DATA_DIR, once, before it is first used. */
function migrateLegacyLocalFiles(): void {
  if (fs.existsSync(LOCAL_DATA_DIR)) return
  const found = LEGACY_LOCAL_FILES
    .map(([file, key]) => ({ from: path.join(process.cwd(), file), to: localFileFor(key) }))
    .filter(({ from }) => fs.existsSync(from))
  if (!found.length) return
  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true })
  for (const { from, to } of found) fs.renameSync(from, to)
}

async function kvGet<T>(key: string): Promise<T | null> {
  const res = await fetch(`${KV_URL}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`KV read failed: ${res.status}`)
  const { result } = await res.json()
  if (!result) return null
  // Upstash stores the request body verbatim. Older versions of this file
  // double-encoded values, so unwrap a JSON string if one comes back.
  const parsed = JSON.parse(result)
  return (typeof parsed === 'string' ? JSON.parse(parsed) : parsed) as T
}

async function kvSet(key: string, value: unknown): Promise<void> {
  const res = await fetch(`${KV_URL}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    body: JSON.stringify(value),
  })
  if (!res.ok) throw new Error(`KV write failed: ${res.status}`)
}

async function kvDel(key: string): Promise<void> {
  const res = await fetch(`${KV_URL}/del/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
  })
  if (!res.ok) throw new Error(`KV delete failed: ${res.status}`)
}

function readLocal<T>(key: string): T | null {
  migrateLegacyLocalFiles()
  const file = localFileFor(key)
  if (!fs.existsSync(file)) return null
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) as T
  } catch {
    return null
  }
}

async function writeLocal(key: string, value: unknown): Promise<void> {
  migrateLegacyLocalFiles()
  const file = localFileFor(key)
  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true })
  // Write-then-rename so a crash mid-write never leaves a truncated file.
  const temp = `${file}.${process.pid}.tmp`
  fs.writeFileSync(temp, JSON.stringify(value, null, 2), 'utf8')
  // Windows can lock the file for a moment (antivirus, search indexing), so try again before failing.
  for (let attempt = 1; ; attempt++) {
    try { return fs.renameSync(temp, file) } catch (error) {
      const locked = ['EPERM', 'EBUSY', 'EACCES'].includes((error as NodeJS.ErrnoException).code ?? '')
      if (!locked || attempt === 6) throw error
      await new Promise((resolve) => setTimeout(resolve, 40 * attempt))
    }
  }
}

function deleteLocal(key: string): void {
  migrateLegacyLocalFiles()
  const file = localFileFor(key)
  if (fs.existsSync(file)) fs.unlinkSync(file)
}

const NO_STORAGE = "No persistent storage configured. Add the Upstash Redis (Vercel KV) integration in the Vercel project's Storage tab so admin edits survive deploys — see KV_REST_API_URL / KV_REST_API_TOKEN."

async function getValue<T>(key: string): Promise<T | null> {
  if (hasKv()) return kvGet<T>(key)
  if (isProd) return null
  return readLocal<T>(key)
}

async function setValue(key: string, value: unknown): Promise<void> {
  if (hasKv()) return kvSet(key, value)
  if (isProd) throw new Error(NO_STORAGE)
  await writeLocal(key, value)
}

async function deleteValue(key: string): Promise<void> {
  if (hasKv()) return kvDel(key)
  if (isProd) throw new Error(NO_STORAGE)
  deleteLocal(key)
}

export function storageMode(): 'kv' | 'local-file' | 'none' {
  if (hasKv()) return 'kv'
  return isProd ? 'none' : 'local-file'
}

// ── Draft and published content ────────────────────────────────────────

export async function readPortfolioData(): Promise<Record<string, unknown>> {
  return (await getValue<Record<string, unknown>>(KEYS.draft)) ?? {}
}

export async function writePortfolioData(data: Record<string, unknown>): Promise<void> {
  await setValue(KEYS.draft, data)
}

export async function clearPortfolioDraft(): Promise<void> {
  await deleteValue(KEYS.draft)
}

export async function readPublishedData(): Promise<Record<string, unknown> | null> {
  return getValue<Record<string, unknown>>(KEYS.published)
}

export async function writePublishedData(data: Record<string, unknown>): Promise<void> {
  await setValue(KEYS.published, data)
}

export async function updatePortfolioSection(section: string, data: unknown): Promise<void> {
  const current = await readPortfolioData()
  current[section] = data
  await writePortfolioData(current)
}

// ── Version history ────────────────────────────────────────────────────
// Each snapshot is stored under its own key so a single value never grows
// past KV size limits; a small index lists them newest first.

export type HistoryKind = 'publish' | 'checkpoint' | 'autosave' | 'before-restore' | 'discarded'

export interface HistoryMeta {
  id: string
  createdAt: string
  kind: HistoryKind
  note?: string
  /** Top-level sections that differ from the previous comparable state. */
  sections: string[]
  bytes: number
}

export interface HistoryEntry extends HistoryMeta {
  data: Record<string, unknown>
}

export const HISTORY_LIMIT = 40

export async function listHistory(): Promise<HistoryMeta[]> {
  return (await getValue<HistoryMeta[]>(KEYS.historyIndex)) ?? []
}

export async function readHistoryEntry(id: string): Promise<HistoryEntry | null> {
  if (!/^[a-z0-9-]+$/i.test(id)) return null
  const meta = (await listHistory()).find(entry => entry.id === id)
  if (!meta) return null
  const data = await getValue<Record<string, unknown>>(KEYS.history(id))
  return data ? { ...meta, data } : null
}

export async function appendHistory(entry: Omit<HistoryMeta, 'id' | 'createdAt' | 'bytes'>, data: Record<string, unknown>): Promise<HistoryMeta> {
  const createdAt = new Date().toISOString()
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const meta: HistoryMeta = { ...entry, id, createdAt, bytes: JSON.stringify(data).length }
  await setValue(KEYS.history(id), data)
  const index = [meta, ...await listHistory()]
  const kept = index.slice(0, HISTORY_LIMIT)
  await setValue(KEYS.historyIndex, kept)
  // Remove snapshots that fell off the end of the index.
  await Promise.all(index.slice(HISTORY_LIMIT).map(old => deleteValue(KEYS.history(old.id)).catch(() => {})))
  return meta
}

// ── Contact inbox ──────────────────────────────────────────────────────
// Every contact submission is kept, so a message is never lost when email
// delivery fails. Visible only to the admin.

export interface ContactMessage {
  id: string
  receivedAt: string
  name: string
  email: string
  subject: string
  message: string
  delivery: 'sent' | 'failed' | 'not-configured'
  autoReply?: 'sent' | 'failed' | 'skipped'
  error?: string
  read?: boolean
}

export const MESSAGE_LIMIT = 200

export async function listMessages(): Promise<ContactMessage[]> {
  return (await getValue<ContactMessage[]>(KEYS.messages)) ?? []
}

export async function saveMessage(message: ContactMessage): Promise<void> {
  const current = (await listMessages()).filter(item => item.id !== message.id)
  await setValue(KEYS.messages, [message, ...current].slice(0, MESSAGE_LIMIT))
}

export async function updateMessages(update: (messages: ContactMessage[]) => ContactMessage[]): Promise<ContactMessage[]> {
  const next = update(await listMessages())
  await setValue(KEYS.messages, next)
  return next
}

// ── Game scores ────────────────────────────────────────────────────────
// The best score of each player of Commit City. Players are keyed hashes, not IP addresses.

export type Game = 'city' | 'code'
const scoresKey = (game: Game) => `game:scores:${game}`
export const TOP_SCORES = 5
export type ScoreRow = { player: string; score: number }

export const scoresAvailable = () => hasKv() || !isProd

async function kvPipeline(commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(`${KV_URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    body: JSON.stringify(commands),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`KV scores failed: ${res.status}`)
  const replies = await res.json() as { result?: unknown; error?: string }[]
  const failed = replies.find((item) => item.error)
  if (failed) throw new Error(`KV scores failed: ${failed.error}`)
  return replies.map((item) => item.result)
}

let localScores: Promise<unknown> = Promise.resolve()

/** Keeps the higher of the saved and the new score, also when two rounds end together. */
export async function raiseScore(game: Game, player: string, score: number): Promise<void> {
  if (hasKv()) { await kvPipeline([['ZADD', scoresKey(game), 'GT', score, player]]); return }
  if (isProd) throw new Error(NO_STORAGE)
  const save = localScores.then(async () => {
    const all = readLocal<Record<string, number>>(scoresKey(game)) ?? {}
    if (score > (all[player] ?? 0)) await writeLocal(scoresKey(game), { ...all, [player]: score })
  })
  localScores = save.catch(() => {})
  await save
}

export async function readScores(game: Game, player: string): Promise<{ top: ScoreRow[]; you: { score: number; rank: number } | null; players: number }> {
  if (hasKv()) {
    const [rows, score, rank, players] = await kvPipeline([
      ['ZREVRANGE', scoresKey(game), 0, TOP_SCORES - 1, 'WITHSCORES'], ['ZSCORE', scoresKey(game), player], ['ZREVRANK', scoresKey(game), player], ['ZCARD', scoresKey(game)],
    ]) as [string[], string | null, number | null, number]
    const top: ScoreRow[] = []
    for (let index = 0; index < rows.length; index += 2) top.push({ player: rows[index], score: Number(rows[index + 1]) })
    return { top, you: score === null || rank === null ? null : { score: Number(score), rank: rank + 1 }, players }
  }
  const rows = Object.entries(readLocal<Record<string, number>>(scoresKey(game)) ?? {}).map(([id, score]) => ({ player: id, score })).sort((a, b) => b.score - a.score)
  const index = rows.findIndex((row) => row.player === player)
  return { top: rows.slice(0, TOP_SCORES), you: index < 0 ? null : { score: rows[index].score, rank: index + 1 }, players: rows.length }
}
