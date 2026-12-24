import { test, expect, type APIRequestContext } from '@playwright/test'
import nextEnv from '@next/env'
import fs from 'node:fs'
import path from 'node:path'
import { blogDrafts } from '../src/config/blog-drafts'

const draftSlugs = blogDrafts.filter(post => post.status === 'draft').map(post => post.slug!)

test('unpublished blog drafts never reach visitors', async ({ request }) => {
  test.slow() // Visits many routes; next dev compiles each one on first request.
  const api = await (await request.get('/api/portfolio/')).json()
  const publicSlugs = api.blog.map((post: { slug?: string; id: string }) => post.slug || post.id)
  const feed = await (await request.get('/feed.xml')).text()
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const index = await (await request.get('/blog/')).text()

  for (const slug of draftSlugs) {
    if (publicSlugs.includes(slug)) continue // published on this server by its owner
    expect((await request.get(`/blog/${slug}/`)).status(), slug).toBe(404)
    expect(feed).not.toContain(slug)
    expect(sitemap).not.toContain(slug)
    expect(index).not.toContain(slug)
  }
})

test('the writing page renders and links its feed', async ({ page }) => {
  await page.goto('/blog/')
  await expect(page.getByRole('heading', { level: 1, name: 'Writing' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Subscribe via RSS' })).toHaveAttribute('href', '/feed.xml')
})

/** Local-only: version history and the contact inbox against local file storage. */
test.describe('admin history and inbox (local storage)', () => {
  test.describe.configure({ mode: 'serial' })
  let api: APIRequestContext
  const dataDir = path.join(process.cwd(), '.portfolio-data')
  const backupDir = path.join(process.cwd(), 'test-results', 'portfolio-data-backup-history')
  let hadData = false

  test.beforeAll(async ({ playwright, baseURL }) => {
    test.skip(!/^http:\/\/(localhost|127\.0\.0\.1):\d+\/?$/.test(baseURL || ''), 'Only runs against a local server')
    nextEnv.loadEnvConfig(process.cwd())
    test.skip(!process.env.JWT_SECRET, 'Admin signing secret is not configured')
    const { generateToken, getCookieName } = await import('../src/lib/admin/auth')
    api = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { Origin: baseURL!.replace(/\/$/, ''), Cookie: `${getCookieName()}=${generateToken()}` },
    })
    const status = await (await api.get('/api/admin/history/')).json()
    test.skip(status.storage !== 'local-file', 'Needs local file storage (next dev without KV)')
    hadData = fs.existsSync(dataDir)
    fs.rmSync(backupDir, { recursive: true, force: true })
    if (hadData) fs.cpSync(dataDir, backupDir, { recursive: true })
  })

  test.afterAll(async () => {
    if (!api) return
    await api.dispose()
    fs.rmSync(dataDir, { recursive: true, force: true })
    if (hadData) fs.cpSync(backupDir, dataDir, { recursive: true })
    fs.rmSync(backupDir, { recursive: true, force: true })
  })

  test('named versions can be compared, restored and discarded', async () => {
    const draft = await (await api.get('/api/admin/portfolio/')).json()
    const original = draft.about.projectsHeading as string

    const put = (heading: string) => api.put('/api/admin/portfolio/', { data: { section: 'about', data: { ...draft.about, projectsHeading: heading } } })
    expect((await put('History check A')).ok()).toBeTruthy()
    const checkpoint = await api.post('/api/admin/history/', { data: { action: 'checkpoint', note: 'Heading A' } })
    expect(checkpoint.ok()).toBeTruthy()
    const { version } = await checkpoint.json()
    expect(version.sections).toEqual(['about'])

    expect((await put('History check B')).ok()).toBeTruthy()
    const entry = await (await api.get(`/api/admin/history/?id=${version.id}`)).json()
    expect(entry.data.about.projectsHeading).toBe('History check A')

    expect((await api.post('/api/admin/history/', { data: { action: 'restore', id: version.id } })).ok()).toBeTruthy()
    expect((await (await api.get('/api/admin/portfolio/')).json()).about.projectsHeading).toBe('History check A')

    const kinds = (await (await api.get('/api/admin/history/')).json()).versions.map((v: { kind: string }) => v.kind)
    expect(kinds.slice(0, 2)).toEqual(['before-restore', 'checkpoint'])

    const discard = await api.delete('/api/admin/portfolio/')
    expect(discard.ok()).toBeTruthy()
    const after = await api.get('/api/admin/portfolio/')
    expect(after.headers()['x-portfolio-has-draft']).toBe('false')
    expect((await after.json()).about.projectsHeading).toBe(original)
    const latest = (await (await api.get('/api/admin/history/')).json()).versions[0]
    expect(latest.kind).toBe('discarded')

    // A tab still holding the discarded content must not be able to publish it.
    const stale = await api.post('/api/admin/save/', { data: { ...draft, about: { ...draft.about, projectsHeading: 'History check A' } } })
    expect(stale.status()).toBe(409)
    expect((await (await api.get('/api/portfolio/')).json()).about.projectsHeading).toBe(original)
  })

  test('an edit warns on close until it is saved, and a failed save is retried on publish', async ({ page, baseURL }) => {
    const { generateToken, getCookieName, ADMIN_HINT_COOKIE } = await import('../src/lib/admin/auth')
    await page.context().addCookies([
      { name: getCookieName(), value: generateToken(), url: baseURL! },
      { name: ADMIN_HINT_COOKIE, value: '1', url: baseURL! },
    ])
    let warnings = 0
    page.on('dialog', dialog => {
      if (dialog.type() === 'beforeunload') warnings += 1
      void dialog.dismiss()
    })

    // Hold the first draft write open, then fail it.
    let failWrite = () => {}
    let writes = 0
    await page.route(/\/api\/admin\/portfolio\/?$/, async route => {
      if (route.request().method() !== 'PUT') return route.continue()
      writes += 1
      if (writes > 1) return route.continue()
      await new Promise<void>(resolve => { failWrite = resolve })
      await route.fulfill({ status: 500, json: { error: 'Simulated outage' } })
    })

    await page.goto('/')
    await page.getByRole('button', { name: 'Open editor' }).click()
    await page.getByRole('tab', { name: /^Content/ }).click()
    const heading = `Retry check ${Date.now()}`
    await page.getByLabel('Projects Heading').fill(heading)
    await page.getByRole('button', { name: 'Save Content' }).click()
    await expect.poll(() => writes).toBe(1)

    // The write is in flight, so nothing is queued any more: closing must warn.
    await page.close({ runBeforeUnload: true })
    await expect.poll(() => warnings).toBe(1)

    failWrite()
    await expect(page.getByText('Simulated outage')).toBeVisible()
    await page.getByRole('dialog', { name: 'Admin Panel' }).getByRole('button', { name: 'Publish changes' }).click()
    await expect(page.getByText('Portfolio changes published')).toBeVisible()
    expect((await (await api.get('/api/portfolio/')).json()).about.projectsHeading).toBe(heading)
  })

  test('contact messages land in the admin inbox', async ({ request }) => {
    const subject = `Inbox check ${Date.now()}`
    const send = await request.post('/api/contact/', {
      data: { name: 'Playwright', email: 'playwright@example.com', subject, message: 'Checking that messages are kept.' },
      headers: { 'x-forwarded-for': `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` },
    })
    expect(send.ok(), await send.text()).toBeTruthy()
    const inbox = await (await api.get('/api/admin/messages/')).json()
    const message = inbox.messages.find((item: { subject: string }) => item.subject === subject)
    expect(message).toBeTruthy()
    expect(message.read).toBeFalsy()

    const patched = await (await api.patch('/api/admin/messages/', { data: { ids: [message.id], read: true } })).json()
    expect(patched.messages.find((item: { id: string }) => item.id === message.id).read).toBe(true)
    const removed = await (await api.delete('/api/admin/messages/', { data: { ids: [message.id] } })).json()
    expect(removed.messages.some((item: { id: string }) => item.id === message.id)).toBe(false)
  })
})
