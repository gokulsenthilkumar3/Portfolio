import { test, expect } from '@playwright/test'

const subRoutes = ['/downloads/', '/resume/', '/blog/', '/now/', '/uses/', '/guestbook/', '/projects/forgeos/', '/projects/forex-prediction/']

for (const design of ['editorial', 'cinematic', 'grid'] as const) {
  test(`${design}: every sub-page renders without overflow on desktop and mobile`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(design === 'editorial' ? '/' : `/?design=${design}`)
    for (const route of subRoutes) {
      await page.setViewportSize({ width: 1280, height: 844 })
      await page.goto(route)
      await expect(page.locator('html')).toHaveAttribute('data-design', design)
      await expect(page.locator('h1')).toBeVisible()
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 844 })
        const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        await expect.poll(overflow, { message: `${route} at ${width}px` }).toBeLessThanOrEqual(2)
      }
    }
    expect(errors).toEqual([])
  })
}

test('a previewed or previously saved theme never replaces Editorial for good', async ({ page, context }) => {
  await page.goto('/?design=grid')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'grid')
  await page.evaluate(() => localStorage.setItem('portfolio_design_v1', 'cinematic')) // written by the old switcher
  const next = await context.newPage()
  await next.goto('/')
  await expect(next.locator('html')).toHaveAttribute('data-design', 'editorial')
})

test('every icon the page asks for loads, including those in the manifest', async ({ page, request }) => {
  await page.goto('/')
  const links = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"], meta[property="og:image"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href') || new URL(node.getAttribute('content')!).pathname))
  expect(links.length).toBeGreaterThanOrEqual(5)
  const manifest = await (await request.get('/site.webmanifest')).json()
  for (const asset of [...links, ...manifest.icons.map((icon: { src: string }) => icon.src)]) expect((await request.get(asset)).ok(), asset).toBeTruthy()
})

test('page titles follow one pattern', async ({ page }) => {
  for (const [path, title] of [['/resume/', 'Resume'], ['/now/', 'Now'], ['/downloads/', 'Apps and downloads'], ['/projects/nexora/', 'Nexora'], ['/no-such-page/', 'Page not found']]) {
    await page.goto(path)
    await expect(page).toHaveTitle(`${title} | Gokul Senthilkumar`)
  }
})

test('the footer is the same on every page, and its links and buttons work', async ({ page }) => {
  await page.goto('/resume/')
  const footer = page.getByRole('contentinfo')
  await expect(footer).toHaveCount(1)
  await footer.getByRole('link', { name: 'Career plan' }).click()
  await expect(page).toHaveURL(/\/#career-plan$/)
  await expect(footer).toHaveCount(1)
  await footer.getByRole('button', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})
