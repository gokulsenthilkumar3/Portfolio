import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/admin/rate-limit'
import { saveMessage, type ContactMessage } from '@/lib/admin/storage'
import { contactAutoReply, contactNotification, emailConfig, sendEmail } from '@/lib/email'
import { getPublishedPortfolio } from '@/lib/server/portfolio'

// Contact form. Each message is (1) emailed to the owner through Resend and
// (2) saved to the admin Inbox, so it is not lost if email delivery fails.
// The visitor is told the message arrived when at least one of those works.
// See src/lib/email.ts for the environment variables.

interface ContactPayload {
  name: string
  email: string
  subject: string
  message: string
  website?: string
}

function validatePayload(body: unknown): body is ContactPayload {
  if (typeof body !== 'object' || body === null) return false
  const b = body as Record<string, unknown>
  const name = typeof b.name === 'string' ? b.name.trim() : ''
  const email = typeof b.email === 'string' ? b.email.trim() : ''
  const subject = typeof b.subject === 'string' ? b.subject.trim() : ''
  const message = typeof b.message === 'string' ? b.message.trim() : ''
  return (
    name.length > 0 && name.length <= 120 &&
    email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    subject.length > 0 && subject.length <= 180 &&
    message.length >= 10 && message.length <= 5000
  )
}

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get('content-length') || 0)
  if (contentLength > 12000) {
    return NextResponse.json({ ok: false, message: 'Message is too large.' }, { status: 413 })
  }

  let body: unknown
  try { body = await req.json() } catch {
    return NextResponse.json({ ok: false, message: 'Invalid JSON body.' }, { status: 400 })
  }

  if (!validatePayload(body)) {
    return NextResponse.json({ ok: false, message: 'Missing or invalid fields.' }, { status: 422 })
  }

  // Honeypot: quietly accept bot submissions without sending mail.
  if (typeof body.website === 'string' && body.website.trim()) {
    return NextResponse.json({ ok: true, message: 'Message received.' })
  }

  const ip = (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim().slice(0, 128)
  const { success } = await rateLimit(`contact:${ip}`, 3, 3600000) // 3 messages per hour
  if (!success) {
    return NextResponse.json({ ok: false, message: 'Too many messages sent. Please try again later.' }, { status: 429 })
  }

  const { personal, seo } = await getPublishedPortfolio()
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || seo.siteUrl).replace(/\/$/, '')
  const details = {
    name: body.name.trim(),
    email: body.email.trim().toLowerCase(),
    subject: body.subject.trim().replace(/[\r\n]+/g, ' '),
    message: body.message.trim(),
    siteName: personal.name,
    siteUrl,
  }

  const record: ContactMessage = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    receivedAt: new Date().toISOString(),
    name: details.name,
    email: details.email,
    subject: details.subject,
    message: details.message,
    delivery: 'not-configured',
    autoReply: 'skipped',
  }

  const config = emailConfig(personal.email)
  if (config) {
    try {
      await sendEmail(config, { to: config.to, ...contactNotification(details) })
      record.delivery = 'sent'
    } catch (error) {
      record.delivery = 'failed'
      record.error = error instanceof Error ? error.message.slice(0, 300) : 'Unknown delivery error'
      console.error('[contact] delivery failed:', record.error)
    }
    if (record.delivery === 'sent' && config.autoReply) {
      try {
        await sendEmail(config, contactAutoReply({ ...details, ownerName: personal.name, ownerEmail: config.to }))
        record.autoReply = 'sent'
      } catch (error) {
        record.autoReply = 'failed'
        console.error('[contact] auto-reply failed:', error)
      }
    }
  }

  let stored = false
  try {
    await saveMessage(record)
    stored = true
  } catch (error) {
    console.error('[contact] inbox save failed:', error)
  }

  if (record.delivery === 'sent') {
    return NextResponse.json({
      ok: true,
      message: record.autoReply === 'sent'
        ? 'Message sent! A confirmation is on its way to your inbox.'
        : 'Message sent. I will reply by email.',
    })
  }
  if (stored) {
    return NextResponse.json({ ok: true, message: 'Message received. I will reply by email.' })
  }

  return NextResponse.json(
    { ok: false, fallback: true, message: 'This form could not send your message. Your text is still here, so you can send it from your own email instead.' },
    { status: 503 },
  )
}
