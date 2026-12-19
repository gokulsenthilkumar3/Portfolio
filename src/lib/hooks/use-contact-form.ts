'use client'

import { type FormEvent, useState } from 'react'

export type ContactStatus = 'idle' | 'sending' | 'success' | 'error'

export function useContactForm(email: string) {
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<ContactStatus>('idle')
  const [statusMessage, setStatusMessage] = useState('')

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

    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form).entries())

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || !result?.ok) {
        setStatus('error')
        setStatusMessage(result?.message || 'Something went wrong. Please email me directly.')
        return
      }

      form.reset()
      setStatus('success')
      setStatusMessage(result.message || 'Message sent! I’ll reply within 24h.')
    } catch {
      setStatus('error')
      setStatusMessage('Unable to send right now. Please email me directly.')
    }
  }

  return {
    copied,
    status,
    statusMessage,
    copyEmail,
    backToTop,
    submitContactForm,
  }
}
