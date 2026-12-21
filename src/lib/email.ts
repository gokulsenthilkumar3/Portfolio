// Email delivery through the Resend REST API (https://resend.com/docs/api-reference/emails/send-email).
// No SDK is needed. Configure with environment variables:
//   RESEND_API_KEY      required to send anything
//   CONTACT_TO_EMAIL    where contact messages go (defaults to the site email)
//   CONTACT_FROM_EMAIL  sender, e.g. "Portfolio <hello@your-domain.com>".
//                       Defaults to Resend's test sender, which can only
//                       deliver to the Resend account owner's own address.
//   CONTACT_AUTOREPLY   "true" to send visitors a confirmation. Needs a
//                       sender on a domain verified in Resend.

const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const TEST_SENDER = 'Portfolio <onboarding@resend.dev>'

export interface EmailConfig {
  apiKey: string
  to: string
  from: string
  autoReply: boolean
}

export function emailConfig(fallbackTo: string): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) return null
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || TEST_SENDER
  return {
    apiKey,
    to: process.env.CONTACT_TO_EMAIL?.trim() || fallbackTo,
    from,
    // Resend's shared test domain cannot email arbitrary visitors.
    autoReply: process.env.CONTACT_AUTOREPLY === 'true' && !from.includes('@resend.dev'),
  }
}

export interface OutgoingEmail {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
}

export async function sendEmail(config: EmailConfig, email: OutgoingEmail): Promise<{ id: string }> {
  const res = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.from,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  })
  const body = await res.json().catch(() => null) as { id?: string; message?: string } | null
  if (!res.ok || !body?.id) {
    throw new Error(`Resend ${res.status}: ${body?.message || 'email was not accepted'}`)
  }
  return { id: body.id }
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

const paragraphs = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>')

interface ContactDetails {
  name: string
  email: string
  subject: string
  message: string
  siteName: string
  siteUrl: string
}

function shell(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f5f2eb;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1c1917">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e7e2d8;border-radius:12px">
<tr><td style="padding:28px 28px 8px"><p style="margin:0;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#a16207">${escapeHtml(title)}</p></td></tr>
<tr><td style="padding:8px 28px 28px;font-size:15px;line-height:1.6">${body}</td></tr>
</table></td></tr></table></body></html>`
}

/** Notification sent to the site owner. Reply goes straight to the visitor. */
export function contactNotification(details: ContactDetails): Omit<OutgoingEmail, 'to'> {
  const html = shell(`New message · ${details.siteName}`, `
<h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(details.subject)}</h1>
<p style="margin:0 0 4px"><strong>${escapeHtml(details.name)}</strong></p>
<p style="margin:0 0 20px"><a href="mailto:${escapeHtml(details.email)}" style="color:#a16207">${escapeHtml(details.email)}</a></p>
<div style="padding:16px;background:#faf8f3;border-left:3px solid #d4a853;border-radius:4px">${paragraphs(details.message)}</div>
<p style="margin:20px 0 0;font-size:13px;color:#78716c">Reply to this email to answer ${escapeHtml(details.name)} directly. The message is also saved in the admin Inbox.</p>`)
  const text = `New message from ${details.name} <${details.email}>\n\nSubject: ${details.subject}\n\n${details.message}\n\n— Sent from the contact form at ${details.siteUrl}`
  return { subject: `[Portfolio] ${details.subject}`, html, text, replyTo: details.email }
}

/** Confirmation sent to the visitor. Their message is quoted back. */
export function contactAutoReply(details: ContactDetails & { ownerName: string; ownerEmail: string }): OutgoingEmail {
  const first = details.name.split(/\s+/)[0] || details.name
  const html = shell(details.siteName, `
<p style="margin:0 0 12px">Hi ${escapeHtml(first)},</p>
<p style="margin:0 0 12px">Thanks for getting in touch. Your message reached me and I'll reply within a day or two.</p>
<p style="margin:0 0 20px">— ${escapeHtml(details.ownerName)}</p>
<p style="margin:0 0 8px;font-size:13px;color:#78716c">Your message:</p>
<div style="padding:16px;background:#faf8f3;border-radius:4px;font-size:14px;color:#44403c"><strong>${escapeHtml(details.subject)}</strong><br><br>${paragraphs(details.message)}</div>
<p style="margin:20px 0 0;font-size:13px;color:#78716c"><a href="${escapeHtml(details.siteUrl)}" style="color:#a16207">${escapeHtml(details.siteUrl.replace(/^https?:\/\//, ''))}</a></p>`)
  const text = `Hi ${first},\n\nThanks for getting in touch. Your message reached me and I'll reply within a day or two.\n\n— ${details.ownerName}\n\nYour message:\n${details.subject}\n\n${details.message}\n\n${details.siteUrl}`
  return { to: details.email, subject: `Thanks for your message — ${details.ownerName}`, html, text, replyTo: details.ownerEmail }
}
