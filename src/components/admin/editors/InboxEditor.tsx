'use client'

import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, Mail, MailOpen, RefreshCw, Reply, Send, Trash2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { buildApiPath } from '../AdminProvider'

interface Message {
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

interface EmailStatus {
  configured: boolean
  to: string | null
  from: string | null
  autoReply: boolean
  testSender: boolean
}

const DELIVERY: Record<Message['delivery'], { label: string; tone: string; icon: typeof CheckCircle2 }> = {
  sent: { label: 'Emailed', tone: 'text-emerald-300', icon: CheckCircle2 },
  failed: { label: 'Email failed', tone: 'text-red-300', icon: XCircle },
  'not-configured': { label: 'Inbox only', tone: 'text-amber-300', icon: AlertTriangle },
}

export function InboxEditor() {
  const [messages, setMessages] = useState<Message[] | null>(null)
  const [email, setEmail] = useState<EmailStatus | null>(null)
  const [storage, setStorage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [testing, setTesting] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch(buildApiPath('/api/admin/messages'), { cache: 'no-store' })
      const body = await res.json()
      if (!res.ok) throw new Error(body?.error || 'Could not load messages')
      setMessages(body.messages)
      setEmail(body.email)
      setStorage(body.storage)
      setError(null)
    } catch (loadError) {
      setMessages([])
      setError(loadError instanceof Error ? loadError.message : 'Could not load messages')
    }
  }, [])

  useEffect(() => { load() }, [load])

  const mutate = async (method: 'PATCH' | 'DELETE', payload: object) => {
    const res = await fetch(buildApiPath('/api/admin/messages'), {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const body = await res.json().catch(() => null)
    if (!res.ok) { toast.error(body?.error || 'Could not update messages'); return }
    setMessages(body.messages)
  }

  const toggle = (message: Message) => {
    const opening = openId !== message.id
    setOpenId(opening ? message.id : null)
    if (opening && !message.read) void mutate('PATCH', { ids: [message.id], read: true })
  }

  const remove = (message: Message) => {
    if (!window.confirm(`Delete the message from ${message.name}?`)) return
    void mutate('DELETE', { ids: [message.id] })
  }

  const sendTest = async () => {
    setTesting(true)
    try {
      const res = await fetch(buildApiPath('/api/admin/messages'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test' }),
      })
      const body = await res.json().catch(() => null)
      if (!res.ok) throw new Error(body?.error || 'Test email failed')
      toast.success(`Test email accepted by Resend. Check ${body.to}.`)
    } catch (testError) {
      toast.error(testError instanceof Error ? testError.message : 'Test email failed')
    } finally {
      setTesting(false)
    }
  }

  const unread = messages?.filter(message => !message.read).length ?? 0

  return (
    <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4" aria-labelledby="email-status-title">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="email-status-title" className="text-sm font-bold text-white">Email delivery</h3>
            {email === null ? (
              <p className="mt-0.5 text-[11px] text-gray-400">Checking…</p>
            ) : email.configured ? (
              <p className="mt-0.5 text-[11px] text-gray-400">Messages are emailed to <span className="text-gray-200">{email.to}</span>. Visitor auto-reply is {email.autoReply ? 'on' : 'off'}.</p>
            ) : (
              <p className="mt-0.5 text-[11px] text-amber-200">Resend is not set up. Messages are saved here only — add RESEND_API_KEY to get them by email.</p>
            )}
          </div>
          <button
            type="button"
            onClick={sendTest}
            disabled={!email?.configured || testing}
            className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-500/20 px-3 text-[11px] font-semibold text-blue-200 transition-colors hover:bg-blue-500/30 disabled:opacity-40"
          >
            {testing ? <Loader2 size={12} className="animate-spin" aria-hidden="true" /> : <Send size={12} aria-hidden="true" />} Send test email
          </button>
        </div>
        {email?.configured && email.testSender && (
          <p className="text-[10px] text-gray-500">Using Resend&apos;s test sender, which only delivers to the Resend account&apos;s own address. Verify a domain and set CONTACT_FROM_EMAIL to enable visitor auto-replies.</p>
        )}
        {storage === 'none' && (
          <p className="text-[10px] text-amber-200">Storage is not configured, so messages cannot be kept here. Add the Upstash Redis integration in Vercel.</p>
        )}
      </section>

      <section aria-labelledby="inbox-title" className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 id="inbox-title" className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Messages {messages && <span className="text-gray-500">· {messages.length}{unread ? ` · ${unread} unread` : ''}</span>}
          </h3>
          <button type="button" onClick={load} className="flex min-h-8 items-center gap-1 rounded-lg px-2 text-[10px] text-gray-400 transition-colors hover:bg-white/5 hover:text-white">
            <RefreshCw size={11} aria-hidden="true" /> Refresh
          </button>
        </div>
        {error && <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-[11px] text-red-200" role="alert">{error}</p>}
        {messages === null && <p className="flex items-center gap-2 text-[11px] text-gray-400"><Loader2 size={12} className="animate-spin" aria-hidden="true" /> Loading…</p>}
        {messages?.length === 0 && !error && <p className="text-[11px] text-gray-400">No messages yet. Contact form submissions appear here.</p>}
        <ul className="space-y-2">
          {messages?.map(message => {
            const status = DELIVERY[message.delivery]
            const StatusIcon = status.icon
            const open = openId === message.id
            return (
              <li key={message.id} className={`overflow-hidden rounded-xl border ${message.read ? 'border-white/[0.06] bg-white/[0.02]' : 'border-blue-500/25 bg-blue-500/[0.05]'}`}>
                <button type="button" onClick={() => toggle(message)} aria-expanded={open} className="flex w-full items-start gap-2.5 p-3 text-left hover:bg-white/[0.02]">
                  {message.read ? <MailOpen size={14} className="mt-0.5 shrink-0 text-gray-500" aria-hidden="true" /> : <Mail size={14} className="mt-0.5 shrink-0 text-blue-300" aria-hidden="true" />}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate text-xs ${message.read ? 'text-gray-200' : 'font-semibold text-white'}`}>{message.name}</span>
                      <time dateTime={message.receivedAt} className="shrink-0 text-[10px] text-gray-500">{new Date(message.receivedAt).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
                    </span>
                    <span className="block truncate text-[11px] text-gray-300">{message.subject}</span>
                    <span className={`mt-1 inline-flex items-center gap-1 text-[10px] ${status.tone}`}><StatusIcon size={10} aria-hidden="true" /> {status.label}{message.autoReply === 'sent' && ' · auto-reply sent'}</span>
                  </span>
                </button>
                {open && (
                  <div className="space-y-3 border-t border-white/[0.06] p-3">
                    <p className="text-[11px] text-gray-400">{message.email}</p>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-gray-200">{message.message}</p>
                    {message.error && <p className="text-[10px] text-red-300">Delivery error: {message.error}</p>}
                    <div className="flex gap-1.5">
                      <a href={`mailto:${message.email}?subject=${encodeURIComponent('Re: ' + message.subject)}`} className="flex min-h-8 items-center gap-1 rounded-lg border border-white/10 px-2 text-[10px] text-gray-200 transition-colors hover:bg-white/5">
                        <Reply size={11} aria-hidden="true" /> Reply
                      </a>
                      <button type="button" onClick={() => mutate('PATCH', { ids: [message.id], read: false })} className="flex min-h-8 items-center gap-1 rounded-lg border border-white/10 px-2 text-[10px] text-gray-300 transition-colors hover:bg-white/5">
                        <Mail size={11} aria-hidden="true" /> Mark unread
                      </button>
                      <button type="button" onClick={() => remove(message)} className="flex min-h-8 items-center gap-1 rounded-lg border border-red-500/20 px-2 text-[10px] text-red-300 transition-colors hover:bg-red-500/10">
                        <Trash2 size={11} aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
