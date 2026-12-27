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

test('logo assets load', async ({ request }) => {
  for (const asset of ['/favicon.ico', '/logo.png']) expect((await request.get(asset)).ok(), asset).toBeTruthy()
})
