import { test, expect } from '@playwright/test'
import { isSiteUp, pickCompanyLinks } from '../src/lib/site-status'

test('project browsing and command navigation work on a short mobile screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 650 })
  await page.goto('/')
  await page.getByRole('link', { name: /See all 13 projects/ }).click()
  await page.getByRole('link', { name: 'Velo', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Velo' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Table of contents' })).toBeVisible()
  await page.getByRole('button', { name: /Find a page/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Find a page or project' })
  await dialog.getByRole('textbox').fill('Resume')
  await dialog.getByRole('link', { name: 'Resume', exact: true }).click()
  await page.waitForURL('**/resume/')
  await expect(page.locator('.resume-page')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('href', '/Gokul_S_Resume.pdf')
  await expect(page.getByRole('button', { name: 'Print', exact: true })).toBeVisible()
})

test('contact retains a failed message and clears it after a successful retry', async ({ page }) => {
  let attempt = 0
  await page.route('**/api/contact**', route => {
    attempt += 1
    return route.fulfill({ status: attempt === 1 ? 503 : 200, json: { ok: attempt > 1, message: attempt === 1 ? 'Please try again.' : 'Message received.' } })
  })
  await page.goto('/')
  const form = page.locator('#contact form')
  await form.getByRole('textbox', { name: 'Name', exact: true }).fill('Portfolio visitor')
  await form.getByRole('textbox', { name: 'Email', exact: true }).fill('visitor@example.com')
  await form.getByRole('textbox', { name: 'Subject', exact: true }).fill('Project question')
  await form.getByRole('textbox', { name: 'Message', exact: true }).fill('I would like to learn more about this project.')
  await form.getByRole('button', { name: 'Send message' }).click()
  await expect(form.getByRole('status')).toHaveText('Please try again.')
  await expect(form.getByRole('textbox', { name: 'Subject', exact: true })).toHaveValue('Project question')
  await form.getByRole('button', { name: 'Send message' }).click()
  await expect(form.getByRole('status')).toHaveText('Message received.')
  await expect(form.getByRole('textbox', { name: 'Subject', exact: true })).toBeEmpty()
})

test('a message the site cannot deliver opens in the visitor email app', async ({ page }) => {
  await page.route('**/api/contact**', route => route.fulfill({ status: 503, json: { ok: false, fallback: true, message: 'Not sent.' } }))
  await page.goto('/')
  const form = page.locator('#contact form')
  await expect(form.getByRole('link', { name: 'Open in my email app' })).toHaveCount(0)
  for (const [name, value] of [['Name', 'Visitor'], ['Email', 'visitor@example.com'], ['Subject', 'Q&A: a role'], ['Message', 'First line here.\nSecond line & more.']]) await form.getByRole('textbox', { name, exact: true }).fill(value)
  await form.getByRole('button', { name: 'Send message' }).click()
  const href = await form.getByRole('link', { name: 'Open in my email app' }).getAttribute('href')
  const url = new URL(href!)
  expect(url.protocol).toBe('mailto:')
  expect(url.searchParams.get('subject')).toBe('Q&A: a role')
  expect(url.searchParams.get('body')).toBe('First line here.\r\nSecond line & more.\r\n\r\nVisitor\r\nvisitor@example.com')
  await expect(form.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue(/First line here/)
})

test('downloads never link to a private releases page', async ({ page, playwright }) => {
  await page.goto('/downloads/')
  const links = await page.locator('#apps a[href^="https://github.com/"]').evaluateAll((items) => items.map((item) => item.getAttribute('href')!))
  const visitor = await playwright.request.newContext()
  for (const link of links) expect((await visitor.get(link)).status(), link).not.toBe(404)
  await visitor.dispose()
})

test('the old Uses address opens the tools on the Now page', async ({ page }) => {
  await page.goto('/uses/')
  await expect(page).toHaveURL(/\/now\/#tools$/)
  await expect(page.getByRole('heading', { name: 'Tools I use.' })).toBeVisible()
})

test('the apps page always offers a way to get each app', async ({ page }) => {
  await page.goto('/downloads/')
  await expect(page.locator('#apps li')).toHaveCount(2)
  for (const app of await page.locator('#apps li').all()) await expect(app.getByRole('link', { name: /Ask for|Source code|Download/ }).first()).toBeVisible()
})

test('public routes, feed and project social image resolve', async ({ request }) => {
  for (const path of ['/projects/', '/now/', '/resume/', '/blog/', '/feed.xml/', '/projects/velo/opengraph-image/']) {
    const response = await request.get(path)
    expect(response.ok(), path + ' should resolve').toBeTruthy()
  }
  const unknown = await request.get('/not-a-real-section/')
  expect(unknown.status()).toBe(404)
  expect((await request.get('/guestbook/')).status()).toBe(404)
})

for (const { name, width, height } of [{ name: 'desktop', width: 1440, height: 800 }, { name: 'phone', width: 390, height: 650 }]) {
  test(`Find a page scrolls its own list, stays readable and reaches the last project on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.keyboard.press('Control+k')
    const dialog = page.getByRole('dialog', { name: 'Find a page or project' })
    const links = dialog.getByRole('navigation').getByRole('link')
    await links.first().hover()
    const [text, background] = await links.first().evaluate((link) => [getComputedStyle(link).color, getComputedStyle(link).backgroundColor])
    const light = (value: string) => value.match(/\d+/g)!.slice(0, 3).reduce((sum, part) => sum + Number(part), 0) / 3
    expect(Math.abs(light(background) - light(text))).toBeGreaterThan(120)
    await expect(async () => {
      await page.mouse.wheel(0, 600)
      await expect(links.last()).toBeInViewport({ ratio: 0.9, timeout: 200 })
    }).toPass()
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await expect(dialog.getByRole('textbox')).toBeInViewport()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await page.mouse.move(width / 2, height / 2)
    await expect(async () => {
      await page.mouse.wheel(0, 300)
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100)
    }).toPass()
  })
}

test('the Sitemap page lists every project, and all its links open', async ({ page, request }) => {
  await page.goto('/')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Sitemap' }).click()
  await expect(page).toHaveURL(/\/sitemap\/$/)
  const hrefs = await page.locator('.ed-link-list a').evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
  expect(hrefs.filter((href) => /^\/projects\/.+/.test(href))).toHaveLength(14)
  for (const href of hrefs) expect((await request.get(href)).ok(), href).toBeTruthy()
})

test('only CloudAssert is a link beside the portrait', async ({ page }) => {
  await page.goto('/')
  const links = page.getByRole('complementary', { name: 'At a glance' }).getByRole('link')
  await expect(links).toHaveText(['CloudAssert'])
  await expect(links).toHaveAttribute('href', /^https:\/\/(www\.cloudassert|hybr)\.com\/$/)
})

test('the company link uses the company site, and the fallback only while that is down', async () => {
  const jobs = [{ id: 'a', url: 'https://company.test/', fallbackUrl: 'https://product.test/' }, { id: 'b', url: 'https://only.test/' }, { id: 'c' }]
  expect(await pickCompanyLinks(jobs, async () => true)).toEqual({ a: 'https://company.test/', b: 'https://only.test/' })
  expect(await pickCompanyLinks(jobs, async () => false)).toEqual({ a: 'https://product.test/', b: 'https://only.test/' })
  expect(await isSiteUp('https://company.test/', async () => new Response('', { status: 200 }))).toBe(true)
  expect(await isSiteUp('https://company.test/', async () => new Response('', { status: 500 }))).toBe(false)
  expect(await isSiteUp('https://company.test/', async () => { throw new Error('offline') })).toBe(false)
})

for (const width of [1264, 1440, 1911, 2560]) {
  test(`the page fills a ${width}px wide screen with small, equal side margins`, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 })
    for (const path of ['/', '/projects/', '/projects/nexora/']) {
      await page.goto(path)
      const [left, right] = await page.locator('.ed-footer').evaluate((footer) => { const box = footer.getBoundingClientRect(); return [box.left, document.documentElement.clientWidth - box.right] })
      expect(Math.abs(left - right), path).toBeLessThanOrEqual(1)
      expect(left / width, path).toBeLessThan(0.1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0)
    }
  })
}
