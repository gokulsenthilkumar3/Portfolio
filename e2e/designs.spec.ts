import fs from 'node:fs'
import { test, expect } from '@playwright/test'
import { getLatestCheckRun } from '../src/lib/ci-status'

const subRoutes = ['/projects/', '/downloads/', '/resume/', '/blog/', '/now/', '/testing/', '/projects/tradebridge/', '/sitemap/', '/projects/forgeos/', '/projects/forex-prediction/']

test('every sub-page renders without overflow on desktop and mobile', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  for (const route of subRoutes) {
    await page.setViewportSize({ width: 1280, height: 844 })
    await page.goto(route)
    await expect(page.locator('h1')).toBeVisible()
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 844 })
      const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      await expect.poll(overflow, { message: `${route} at ${width}px` }).toBeLessThanOrEqual(2)
    }
  }
  expect(errors).toEqual([])
})

test('old theme links open the normal site', async ({ page }) => {
  for (const design of ['grid', 'cinematic']) {
    await page.goto(`/?design=${design}`)
    await expect(page.locator('.ed-hero__title')).toBeVisible()
  }
})

test('every icon the page asks for loads, including those in the manifest', async ({ page, request }) => {
  await page.goto('/')
  const links = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"], meta[property="og:image"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href') || new URL(node.getAttribute('content')!).pathname))
  expect(links.length).toBeGreaterThanOrEqual(5)
  const manifest = await (await request.get('/site.webmanifest')).json()
  for (const asset of [...links, ...manifest.icons.map((icon: { src: string }) => icon.src)]) expect((await request.get(asset)).ok(), asset).toBeTruthy()
})

test('page titles follow one pattern', async ({ page }) => {
  for (const [path, title] of [['/resume/', 'Resume'], ['/now/', 'What I am doing now'], ['/downloads/', 'Get the apps'], ['/testing/', 'How I test'], ['/projects/', 'All projects'], ['/projects/nexora/', 'Nexora'], ['/no-such-page/', 'Page not found']]) {
    await page.goto(path)
    await expect(page).toHaveTitle(`${title} | Gokul Senthilkumar`)
  }
})

test('the footer is the same on every page, and its links and buttons work', async ({ page }) => {
  await page.goto('/resume/')
  const footer = page.getByRole('contentinfo')
  await expect(footer).toHaveCount(1)
  await footer.getByRole('link', { name: 'Research' }).click()
  await expect(page).toHaveURL(/\/#research$/)
  await expect(footer).toHaveCount(1)
  await footer.getByRole('button', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('a dark browser still gets the light site', async ({ browser }) => {
  const page = await browser.newPage({ colorScheme: 'dark' })
  await page.goto('/')
  const colours = await page.evaluate(() => {
    const css = (selector: string) => getComputedStyle(document.querySelector(selector)!)
    return { scheme: css('html').colorScheme, page: css('html').backgroundColor, photo: css('.ed-portrait-box').backgroundColor, button: css('.ed-btn-solid').backgroundColor }
  })
  expect(colours).toEqual({ scheme: 'light only', page: 'rgb(245, 242, 235)', photo: 'rgb(230, 226, 216)', button: 'rgb(25, 24, 22)' })
  await page.emulateMedia({ media: 'print' })
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(255, 255, 255)')
  await page.close()
})

test('the forex research shows its chart on the home page, list and project page', async ({ page }) => {
  for (const url of ['/', '/projects/', '/projects/forex-prediction/']) {
    await page.goto(url)
    await expect(page.locator('.fx svg')).toHaveCount(1)
  }
})

test('the home page shows the three products as whole screens, large enough to read', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('.ed-feature__shot .shot__wide:visible')).toHaveCount(3)
  for (const image of await page.locator('.ed-feature__shot .shot__wide').all()) expect((await image.boundingBox())!.width).toBeGreaterThan(650)
  expect((await page.locator('.ed-features').boundingBox())!.height).toBeLessThan(1800)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.ed-feature__shot .shot__phone:visible')).toHaveCount(3)
  await expect(page.locator('.ed-feature__shot .shot__wide:visible')).toHaveCount(0)
})

test('a project picture opens larger, and closes with the button, Escape or a click outside', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/projects/forgeos/')
  const small = page.getByRole('button', { name: /^Enlarge picture/ }).first()
  const viewer = page.getByRole('dialog')
  const width = async (target: typeof small) => (await target.locator('img').boundingBox())!.width
  const before = await width(small)
  for (const close of [() => viewer.getByRole('button', { name: 'Close' }).click(), () => page.keyboard.press('Escape'), () => page.mouse.click(5, 450)]) {
    await small.click()
    await expect(viewer).toBeInViewport({ ratio: 1 })
    expect(await width(viewer)).toBeGreaterThan(before * 1.1)
    await expect.poll(() => viewer.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeGreaterThan(1200)
    await close()
    await expect(viewer).toHaveCount(0)
    await expect(small).toBeFocused()
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await small.click()
  expect(await width(viewer)).toBeGreaterThanOrEqual(1000)
  expect(await viewer.locator('.shot-view__area').evaluate((area) => { area.scrollLeft = 5000; return area.scrollLeft })).toBeGreaterThan(500)
})

test('How I test is linked from the home page, and names only test files that exist', async ({ page }) => {
  await page.goto('/')
  await page.locator('#skills').getByRole('link', { name: /How I test/ }).click()
  await expect(page).toHaveURL(/\/testing\/$/)
  await expect(page.locator('#bugs li')).toHaveCount(3)
  const files = await page.locator('#bugs a').evaluateAll((links) => links.map((link) => link.getAttribute('href')!.split('/').pop()!))
  for (const file of files) expect(fs.existsSync(`e2e/${file}`), file).toBe(true)
  await expect(page.locator('.ed-check a')).toHaveAttribute('href', /^https:\/\/github\.com\/gokulsenthilkumar3\/Portfolio\/actions\//)
})

test('the check result says passed only when GitHub says so', async () => {
  const answer = (conclusion: string) => async () => Response.json({ workflow_runs: [{ conclusion, html_url: 'https://github.test/run' }] })
  expect(await getLatestCheckRun(answer('success'))).toEqual({ passed: true, url: 'https://github.test/run' })
  expect(await getLatestCheckRun(answer('failure'))).toEqual({ passed: false, url: 'https://github.test/run' })
  expect(await getLatestCheckRun(async () => new Response('', { status: 403 }))).toBeNull()
  expect(await getLatestCheckRun(async () => { throw new Error('offline') })).toBeNull()
})
