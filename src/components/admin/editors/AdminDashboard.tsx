'use client'

import { useEffect, useState } from 'react'
import { buildApiPath, useAdmin } from '../AdminProvider'
import { motion } from 'framer-motion'
import { FolderGit2, Wrench, Briefcase, Activity, ShieldCheck, Inbox, BookOpen } from 'lucide-react'

export function AdminDashboard() {
  const { portfolioData, isPublishing, hasUnsavedChanges, publishError, openAdminPanel } = useAdmin()
  const [inbox, setInbox] = useState<{ unread: number; total: number; emailReady: boolean } | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(buildApiPath('/api/admin/messages'), { cache: 'no-store' })
      .then(res => res.ok ? res.json() : null)
      .then(body => {
        if (!cancelled && body) setInbox({
          unread: body.messages.filter((m: { read?: boolean }) => !m.read).length,
          total: body.messages.length,
          emailReady: Boolean(body.email?.configured),
        })
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const posts = portfolioData.blog ?? []
  const draftPosts = posts.filter(post => post.status === 'draft').length

  const stats = [
    { label: 'Projects', value: portfolioData.projects?.length || 0, icon: FolderGit2, color: 'text-blue-400' },
    { label: 'Skills', value: portfolioData.skills?.length || 0, icon: Wrench, color: 'text-green-400' },
    { label: 'Experiences', value: portfolioData.experiences?.length || 0, icon: Briefcase, color: 'text-purple-400' },
    { label: 'Education', value: portfolioData.education?.length || 0, icon: Activity, color: 'text-orange-400' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-primary/20 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg bg-white/5 ${stat.color} group-hover:scale-110 transition-transform`}>
                  <Icon size={16} />
                </div>
                <span className="text-2xl font-black text-white">{stat.value}</span>
              </div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-gray-500">{stat.label}</p>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button type="button" onClick={() => openAdminPanel('inbox')} className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-left transition-colors hover:border-blue-500/30">
          <div className="mb-2 flex items-center justify-between">
            <Inbox size={16} className="text-sky-400" aria-hidden="true" />
            <span className="text-2xl font-black text-white">{inbox ? inbox.unread : '–'}</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Unread messages</p>
          {inbox && !inbox.emailReady && <p className="mt-1 text-[10px] text-amber-300">Email delivery not set up</p>}
        </button>
        <button type="button" onClick={() => openAdminPanel('blog')} className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-left transition-colors hover:border-blue-500/30">
          <div className="mb-2 flex items-center justify-between">
            <BookOpen size={16} className="text-amber-300" aria-hidden="true" />
            <span className="text-2xl font-black text-white">{posts.length - draftPosts}</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Live articles</p>
          {draftPosts > 0 && <p className="mt-1 text-[10px] text-amber-300">{draftPosts} draft{draftPosts === 1 ? '' : 's'} waiting for review</p>}
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/20">
            <ShieldCheck size={16} className="text-primary" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Publishing status</h4>
            <p className="text-[10px] text-gray-400">Curated content stays authoritative until you publish.</p>
          </div>
        </div>
        <div className="space-y-2 text-[11px]" aria-live="polite">
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-400 font-medium">Draft</span>
            <span className="text-gray-200 font-bold">{hasUnsavedChanges ? 'Ready to publish' : 'In sync'}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-400 font-medium">Server</span>
            <span className={isPublishing ? 'text-blue-300 font-bold' : 'text-gray-200 font-bold'}>{isPublishing ? 'Publishing…' : 'Protected'}</span>
          </div>
          {publishError && <p className="text-red-300" role="alert">{publishError}</p>}
        </div>
      </div>
    </div>
  )
}
