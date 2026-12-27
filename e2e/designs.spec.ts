import { test, expect } from '@playwright/test'

const subRoutes = ['/projects/', '/downloads/', '/resume/', '/blog/', '/now/', '/projects/tradebridge/', '/sitemap/', '/projects/forgeos/', '/projects/forex-prediction/']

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
  for (const [path, title] of [['/resume/', 'Resume'], ['/now/', 'What I am doing now'], ['/downloads/', 'Get the apps'], ['/projects/', 'All projects'], ['/projects/nexora/', 'Nexora'], ['/no-such-page/', 'Page not found']]) {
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
