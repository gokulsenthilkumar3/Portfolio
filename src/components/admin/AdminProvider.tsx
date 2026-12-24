'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { baselineData, parsePortfolioData, type PortfolioData } from '@/lib/portfolio-content'
import { toast } from 'sonner'

const STORAGE_KEY = 'portfolio_data_v2'
const LEGACY_STORAGE_KEY = 'portfolio_data_v1'
const LEGACY_MIGRATED_KEY = 'portfolio_legacy_draft_migrated_v1'

function legacyBrowserDraft(): PortfolioData | null {
  try {
    if (localStorage.getItem(LEGACY_MIGRATED_KEY)) return null
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY)
    return legacy ? parsePortfolioData(JSON.parse(legacy)) : null
  } catch {
    // Keep the original value untouched so it can still be recovered manually.
    return null
  }
}

export function buildApiPath(path: string) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
  const normalizedBase = basePath.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${normalizedBase}${normalizedPath}` || normalizedPath
}

interface AdminContextType {
  isAdmin: boolean
  portfolioData: PortfolioData
  activate: () => void
  deactivate: () => void
  openAdminPanel: (tab?: string) => void
  closeAdminPanel: () => void
  adminPanelOpen: boolean
  adminPanelTab: string
  updateSection: (section: keyof PortfolioData, data: unknown) => Promise<void>
  isSaving: boolean
  isPublishing: boolean
  publishError: string | null
  exportConfig: () => string
  verifyPin: (pin: string) => Promise<boolean>
  persistData: (note?: string) => Promise<boolean>
  hasUnsavedChanges: boolean
  reloadDraft: () => Promise<void>
  discardDraft: () => Promise<boolean>
  restoreVersion: (id: string) => Promise<boolean>
  saveCheckpoint: (note: string) => Promise<boolean>
  historyRevision: number
}

export type { PortfolioData }

function saveToStorage(data: PortfolioData) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {}
}

const AdminContext = createContext<AdminContextType>({
  isAdmin: false,
  portfolioData: baselineData,
  activate: () => {},
  deactivate: () => {},
  openAdminPanel: () => {},
  closeAdminPanel: () => {},
  adminPanelOpen: false,
  adminPanelTab: 'dashboard',
  updateSection: async () => {},
  isSaving: false,
  isPublishing: false,
  publishError: null,
  exportConfig: () => '',
  verifyPin: async () => false,
  persistData: async () => false,
  hasUnsavedChanges: false,
  reloadDraft: async () => {},
  discardDraft: async () => false,
  restoreVersion: async () => false,
  saveCheckpoint: async () => false,
  historyRevision: 0,
})

export function AdminProvider({ children, initialData }: { children: React.ReactNode; initialData: PortfolioData }) {
  const [isAdmin, setIsAdmin] = useState(false)
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(initialData)
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishError, setPublishError] = useState<string | null>(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [adminPanelOpen, setAdminPanelOpen] = useState(false)
  const [adminPanelTab, setAdminPanelTab] = useState('dashboard')
  const draftWrites = useRef<Promise<unknown>>(Promise.resolve())
  const writesInFlight = useRef(0)
  // An old browser-only draft the server has not seen; uploaded on publish.
  const unsyncedLegacyDraft = useRef(false)
  // Bumped whenever history changes so the History tab can refetch.
  const [historyRevision, setHistoryRevision] = useState(0)
  const bumpHistory = useCallback(() => setHistoryRevision(value => value + 1), [])

  // Curated content is authoritative for the public page. Only an authenticated
  // admin session may load the durable draft; this prevents stale local storage
  // or third-party profile data from rewriting the visitor experience.
  useEffect(() => {
    let cancelled = false

    const load = async () => {
      // Visitors never have the hint cookie, so they skip the admin probe
      // (and its 401) entirely. The server still checks the real session.
      if (!document.cookie.split(';').some(part => part.trim().startsWith('portfolio_admin_hint='))) return
      try {
        const serverResponse = await fetch(buildApiPath('/api/admin/portfolio'))
        if (serverResponse.ok) {
          const serverData = await serverResponse.json() as Partial<PortfolioData>
          if (!cancelled) {
            setIsAdmin(true)
            const serverHasDraft = serverResponse.headers.get('X-Portfolio-Has-Draft') === 'true'
            const legacy = serverHasDraft ? null : legacyBrowserDraft()
            const nextData = legacy ?? parsePortfolioData({ ...initialData, ...serverData })
            unsyncedLegacyDraft.current = Boolean(legacy)
            setPortfolioData(nextData)
            setHasUnsavedChanges(serverHasDraft || Boolean(legacy))
            saveToStorage(nextData)
          }
        }
      } catch {
        // Unauthenticated visitors use the curated config baseline.
      }

    }

    load().catch(() => {
      // Keep the local/config baseline when an external source is unavailable.
    })

    return () => {
      cancelled = true
    }
  }, [initialData])

  const verifyPinFunc = useCallback(async (pin: string): Promise<boolean> => {
    try {
      const res = await fetch(buildApiPath('/api/admin/auth'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      return res.ok
    } catch {
      return false
    }
  }, [])

  const activate = useCallback(() => {
    setIsAdmin(true)
    fetch(buildApiPath('/api/admin/portfolio'))
      .then(async res => res.ok ? { data: await res.json() as Partial<PortfolioData>, hasDraft: res.headers.get('X-Portfolio-Has-Draft') === 'true' } : null)
      .then(result => {
        if (result) {
          const legacy = result.hasDraft ? null : legacyBrowserDraft()
          const updated = legacy ?? parsePortfolioData({ ...initialData, ...result.data })
          unsyncedLegacyDraft.current = Boolean(legacy)
          setPortfolioData(updated)
          setHasUnsavedChanges(result.hasDraft || Boolean(legacy))
          saveToStorage(updated)
        }
      })
      .catch(console.error)
  }, [initialData])

  const deactivate = useCallback(() => {
    setIsAdmin(false)
    setAdminPanelOpen(false)
    try {
      fetch(buildApiPath('/api/admin/logout'), { method: 'POST' }).catch(console.error)
    } catch (e) {
      console.error('Logout failed', e)
    }
  }, [])

  const openAdminPanel = useCallback((tab = 'dashboard') => {
    setAdminPanelTab(tab)
    setAdminPanelOpen(true)
  }, [])

  const closeAdminPanel = useCallback(() => {
    setAdminPanelOpen(false)
  }, [])

  // Edits update the page immediately; server writes are debounced per section
  // so typing does not send a request for every keystroke.
  const pendingSections = useRef(new Map<keyof PortfolioData, unknown>())
  // Newest edit per section, so a failed write never requeues older content.
  const latestEdits = useRef(new Map<keyof PortfolioData, unknown>())
  const flushTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const flushWaiters = useRef<Array<() => void>>([])

  /** Resolves to false when an edit could not be saved; it stays queued for retry. */
  const flushDraft = useCallback(async (): Promise<boolean> => {
    if (flushTimer.current) { clearTimeout(flushTimer.current); flushTimer.current = null }
    const batch = [...pendingSections.current.entries()]
    pendingSections.current.clear()
    const waiters = flushWaiters.current
    flushWaiters.current = []
    if (!batch.length) {
      const saved = await draftWrites.current.then(() => true, () => false)
      waiters.forEach(resolve => resolve())
      return saved
    }
    setIsSaving(true)
    writesInFlight.current += 1
    const write = draftWrites.current.catch(() => {}).then(async () => {
      for (const [section, data] of batch) {
        const response = await fetch(buildApiPath('/api/admin/portfolio'), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ section, data }),
        })
        if (!response.ok) {
          const result = await response.json().catch(() => null)
          throw new Error(result?.error || 'Draft saved in this browser only; server draft could not be updated')
        }
      }
    })
    draftWrites.current = write
    try {
      await write
      return true
    } catch (error) {
      for (const [section, data] of batch) {
        if (latestEdits.current.get(section) === data) pendingSections.current.set(section, data)
      }
      toast.error(error instanceof Error ? error.message : 'Draft saved in this browser only; server draft could not be updated')
      return false
    } finally {
      writesInFlight.current -= 1
      if (!writesInFlight.current && !flushTimer.current) setIsSaving(false)
      waiters.forEach(resolve => resolve())
    }
  }, [])

  const updateSection = useCallback(async (section: keyof PortfolioData, data: unknown) => {
    try {
      parsePortfolioData({ ...portfolioData, [section]: data })
    } catch (error) {
      const issues = error && typeof error === 'object' && 'issues' in error ? error.issues as { path: PropertyKey[]; message: string }[] : []
      toast.error(issues[0] ? issues[0].path.join('.') + ': ' + issues[0].message : 'Invalid content. Please check the fields.', { id: 'draft-validation' })
      return
    }
    setPortfolioData((current) => {
      const updated = { ...current, [section]: data }
      saveToStorage(updated)
      return updated
    })
    setHasUnsavedChanges(true)
    setIsSaving(true)
    pendingSections.current.set(section, data)
    latestEdits.current.set(section, data)
    if (flushTimer.current) clearTimeout(flushTimer.current)
    flushTimer.current = setTimeout(() => { void flushDraft() }, 700)
    await new Promise<void>(resolve => flushWaiters.current.push(resolve))
  }, [flushDraft, portfolioData])

  // Do not lose an edit that is still queued or being written when the tab closes.
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!pendingSections.current.size && !writesInFlight.current) return
      void flushDraft()
      event.preventDefault()
    }
    window.addEventListener('beforeunload', beforeUnload)
    return () => window.removeEventListener('beforeunload', beforeUnload)
  }, [flushDraft])

  const exportConfig = useCallback(() => {
    return JSON.stringify(portfolioData, null, 2)
  }, [portfolioData])

  const persistData = useCallback(async (note?: string): Promise<boolean> => {
    if (isPublishing) return false
    setIsPublishing(true)
    setPublishError(null)
    try {
      if (unsyncedLegacyDraft.current) {
        for (const section of Object.keys(portfolioData) as (keyof PortfolioData)[]) {
          pendingSections.current.set(section, portfolioData[section])
          latestEdits.current.set(section, portfolioData[section])
        }
      }
      if (!await flushDraft()) {
        setPublishError('Your latest edits could not be saved, so nothing was published. Try again.')
        return false
      }
      unsyncedLegacyDraft.current = false
      const res = await fetch(buildApiPath('/api/admin/save'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(note?.trim() ? { 'X-Publish-Note': encodeURIComponent(note.trim().slice(0, 120)) } : {}) },
        body: JSON.stringify(portfolioData),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null) as { error?: string } | null
        const message = body?.error || 'Failed to save to server'
        setPublishError(message)
        toast.error(message)
        return false
      }
      toast.success('Portfolio changes published')
      setHasUnsavedChanges(false)
      bumpHistory()
      try { localStorage.setItem(LEGACY_MIGRATED_KEY, 'true') } catch {}
      return true
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Server error during save'
      setPublishError(message)
      toast.error(message)
      return false
    } finally {
      setIsPublishing(false)
    }
  }, [bumpHistory, flushDraft, isPublishing, portfolioData])

  const reloadDraft = useCallback(async () => {
    const res = await fetch(buildApiPath('/api/admin/portfolio'), { cache: 'no-store' })
    if (!res.ok) throw new Error('Could not reload the draft')
    const data = await res.json() as Partial<PortfolioData>
    const next = parsePortfolioData({ ...initialData, ...data })
    unsyncedLegacyDraft.current = false
    setPortfolioData(next)
    setHasUnsavedChanges(res.headers.get('X-Portfolio-Has-Draft') === 'true')
    saveToStorage(next)
  }, [initialData])

  const runDraftAction = useCallback(async (request: () => Promise<Response>, success: string, dropsEdits = false): Promise<boolean> => {
    setIsSaving(true)
    try {
      // Discarding must stay possible even when an edit cannot be saved.
      if (!await flushDraft() && !dropsEdits) return false
      const res = await request()
      const body = await res.json().catch(() => null) as { error?: string } | null
      if (!res.ok) {
        toast.error(body?.error || 'The server could not complete that action')
        return false
      }
      if (dropsEdits) {
        pendingSections.current.clear()
        latestEdits.current.clear()
        draftWrites.current = Promise.resolve()
      }
      await reloadDraft()
      bumpHistory()
      toast.success(success)
      return true
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Server error')
      return false
    } finally {
      setIsSaving(false)
    }
  }, [bumpHistory, flushDraft, reloadDraft])

  const discardDraft = useCallback(() => runDraftAction(
    () => fetch(buildApiPath('/api/admin/portfolio'), { method: 'DELETE' }),
    'Draft discarded. It is saved in History if you need it back.',
    true,
  ), [runDraftAction])

  const restoreVersion = useCallback((id: string) => runDraftAction(
    () => fetch(buildApiPath('/api/admin/history'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restore', id }),
    }),
    'Version restored into your draft. Publish to make it live.',
  ), [runDraftAction])

  const saveCheckpoint = useCallback((note: string) => runDraftAction(
    () => fetch(buildApiPath('/api/admin/history'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'checkpoint', note }),
    }),
    'Version saved',
  ), [runDraftAction])

  return (
    <AdminContext.Provider
      value={{
        isAdmin,
        portfolioData,
        activate,
        deactivate,
        openAdminPanel,
        closeAdminPanel,
        adminPanelOpen,
        adminPanelTab,
        updateSection,
        isSaving,
        isPublishing,
        publishError,
        exportConfig,
        verifyPin: verifyPinFunc,
        persistData,
        hasUnsavedChanges,
        reloadDraft,
        discardDraft,
        restoreVersion,
        saveCheckpoint,
        historyRevision,
      }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  return useContext(AdminContext)
}
