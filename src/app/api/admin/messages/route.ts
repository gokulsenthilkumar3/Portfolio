import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { isAdminRequest } from '@/lib/admin/auth'
import { listMessages, storageMode, updateMessages } from '@/lib/admin/storage'
import { emailConfig, sendEmail, escapeHtml } from '@/lib/email'
import { getPublishedPortfolio } from '@/lib/server/portfolio'

// Admin inbox for contact form messages, plus an email delivery check.
//   GET                               → messages and email configuration status
//   PATCH {ids, read}                 → mark messages read / unread
//   DELETE {ids}                      → delete messages
//   POST {action:'test'}              → send a test email to the owner

const Ids = z.array(z.string().regex(/^[a-z0-9-]+$/i)).min(1).max(200)
const PatchSchema = z.object({ ids: Ids, read: z.boolean() })
const DeleteSchema = z.object({ ids: Ids })
const PostSchema = z.object({ action: z.literal('test') })

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
const failure = (error: unknown) => error instanceof z.ZodError
  ? NextResponse.json({ error: error.issues[0]?.message || 'Invalid request' }, { status: 400 })
  : NextResponse.json({ error: error instanceof Error ? error.message : 'Server error' }, { status: 500 })

async function emailStatus() {
  const { personal } = await getPublishedPortfolio()
  const config = emailConfig(personal.email)
  return {
    configured: Boolean(config),
    to: config?.to ?? null,
    from: config?.from ?? null,
    autoReply: config?.autoReply ?? false,
    testSender: Boolean(config?.from.includes('@resend.dev')),
  }
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()
  try {
    const [messages, email] = await Promise.all([listMessages(), emailStatus()])
    return NextResponse.json({ messages, email, storage: storageMode() })
  } catch (error) {
    return failure(error)
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()
  try {
    const { ids, read } = PatchSchema.parse(await request.json())
    const wanted = new Set(ids)
    const messages = await updateMessages(list => list.map(m => wanted.has(m.id) ? { ...m, read } : m))
    return NextResponse.json({ messages })
  } catch (error) {
    return failure(error)
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()
  try {
    const { ids } = DeleteSchema.parse(await request.json())
    const wanted = new Set(ids)
    const messages = await updateMessages(list => list.filter(m => !wanted.has(m.id)))
    return NextResponse.json({ messages })
  } catch (error) {
    return failure(error)
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized()
  try {
    PostSchema.parse(await request.json())
    const { personal } = await getPublishedPortfolio()
    const config = emailConfig(personal.email)
    if (!config) {
      return NextResponse.json({ error: 'RESEND_API_KEY is not set, so no email can be sent.' }, { status: 400 })
    }
    const sentAt = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' })
    const { id } = await sendEmail(config, {
      to: config.to,
      subject: '[Portfolio] Test email — delivery works',
      text: `This is a test from your portfolio admin panel, sent ${sentAt} IST.\n\nSender: ${config.from}\nAuto-reply to visitors: ${config.autoReply ? 'on' : 'off'}`,
      html: `<p>This is a test from your portfolio admin panel, sent ${escapeHtml(sentAt)} IST.</p><p>Sender: ${escapeHtml(config.from)}<br>Auto-reply to visitors: ${config.autoReply ? 'on' : 'off'}</p>`,
    })
    return NextResponse.json({ success: true, id, to: config.to })
  } catch (error) {
    return failure(error)
  }
}
