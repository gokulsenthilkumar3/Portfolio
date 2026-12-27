'use client'

import { type FormEvent, useState } from 'react'

export type ContactStatus = 'idle' | 'sending' | 'success' | 'error'

export function useContactForm(email: string) {
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<ContactStatus>('idle')
  const [statusMessage, setStatusMessage] = useState('')
  // Set when the site could not deliver: opens the visitor's email app with the message filled in.
  const [mailtoHref, setMailtoHref] = useState<string | null>(null)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  const backToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (window.__portfolioLenis && !reduced) {
      window.__portfolioLenis.scrollTo(0, { duration: 1 })
      return
    }
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const submitContactForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('sending')
    setStatusMessage('')
    setMailtoHref(null)

    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form).entries())
    const offerEmailApp = () => {
      const body = `${payload.message}\n\n${payload.name}\n${payload.email}`.replace(/\r?\n/g, '\r\n')
      setMailtoHref(`mailto:${email}?subject=${encodeURIComponent(String(payload.subject))}&body=${encodeURIComponent(body)}`)
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || !result?.ok) {
        setStatus('error')
        if (!result || result.fallback) offerEmailApp()
        setStatusMessage(result?.message || 'Something went wrong. Please email me directly.')
        return
      }

      form.reset()
      setStatus('success')
      setStatusMessage(result.message || 'Message sent. I will reply by email.')
    } catch {
      setStatus('error')
      offerEmailApp()
      setStatusMessage('This form could not send your message. Your text is still here, so you can send it from your own email instead.')
    }
  }

  return {
    copied,
    status,
    statusMessage,
    mailtoHref,
    copyEmail,
    backToTop,
    submitContactForm,
  }
}
