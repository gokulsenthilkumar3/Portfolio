import { test, expect } from '@playwright/test'

test('switches cleanly between Obsidian, Systems Grid, and Editorial Index designs', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', (err) => pageErrors.push(err.message))

  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  await expect(page.getByRole('heading', { name: /I test the seams. Then I build./i })).toBeVisible()

  // Obsidian sub-tabs: All projects / Tour & skills filter
  await page.getByRole('button', { name: 'All 10 projects', exact: true }).click()
  await expect(page.locator('#projects .content-card')).toHaveCount(10)
  await page.getByRole('button', { name: 'Tour', exact: true }).click()
  await page.getByRole('button', { name: 'Test engineering', exact: true }).click()
  await expect(page.locator('.skills-marquee__row')).toHaveCount(1)
  await page.getByRole('button', { name: 'All', exact: true }).click()

  // Switch to Systems Grid
  await page.locator('.minimal-nav__actions').getByRole('button', { name: 'Grid' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'grid')
  await expect(page.getByRole('heading', { level: 1, name: 'Gokul Senthilkumar' })).toBeVisible()
  await expect(page.getByText('FEATURED WORK')).toBeVisible()
  await expect(page.getByText('ENGINEERING IMPACT')).toBeVisible()
  await expect(page.getByRole('link', { name: 'EverGreen One', exact: true })).toBeVisible()

  // Systems Grid sub-tabs: Browse all / Bento & Skills tabs
  await page.getByRole('button', { name: /Browse all 10 projects/i }).click()
  await page.getByRole('button', { name: 'ai', exact: true }).click()
  await expect(page.locator('#projects .sg-compact-card')).toHaveCount(1)
  await page.getByRole('button', { name: 'Show Bento View', exact: true }).click()
  await page.getByRole('button', { name: 'Testing & QA', exact: true }).click()
  await expect(page.locator('#skills .sg-skill-card')).toHaveCount(6)

  // Persists across reload
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'grid')

  // Switch to Editorial Index
  await page.locator('.sg-header__actions').getByRole('button', { name: 'Editorial' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'editorial')
  await expect(page.getByText('01 / SELECTED WORK (INDEX)')).toBeVisible()
  await expect(page.getByText('02 / CORE ENGINEERING')).toBeVisible()
  await expect(page.getByText('03 / QUALITY & INFRA')).toBeVisible()
  await expect(page.getByText('04 / FOCUS AREAS')).toBeVisible()

  // Editorial Index category filter tabs + floating preview
  await page.getByRole('button', { name: 'MOBILE', exact: true }).click()
  await expect(page.locator('.ed-index-row')).toHaveCount(1)
  await page.getByRole('button', { name: 'ALL', exact: true }).click()
  await expect(page.locator('.ed-index-row')).toHaveCount(10)

  const firstRow = page.locator('.ed-index-row').first()
  await firstRow.hover()
  await expect(firstRow.locator('.ed-hover-preview')).toBeVisible()

  // Subpage inherits selected design
  await firstRow.getByRole('link', { name: '[VIEW CASE STUDY]' }).click()
  await page.waitForURL('**/projects/evergreen/**')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'editorial')
  await expect(page.locator('.ed-header')).toBeVisible()

  // Switch back to Obsidian via footer switcher
  await page.locator('.explore-footer__design').getByRole('button', { name: 'Obsidian' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  expect(pageErrors).toEqual([])
})

test('all sub-pages resolve cleanly across all themes and logo assets load', async ({ page, request }) => {
  for (const asset of ['/favicon.ico', '/logo.png']) {
    const res = await request.get(asset)
    expect(res.ok(), `${asset} should load`).toBeTruthy()
  }

  for (const mode of ['cinematic', 'grid', 'editorial'] as const) {
    await page.goto(`/?design=${mode}`)
    await expect(page.locator('html')).toHaveAttribute('data-design', mode)
    for (const subRoute of ['/downloads/', '/resume/', '/blog/', '/now/', '/uses/', '/guestbook/', '/projects/forgeos/']) {
      await page.goto(subRoute)
      await expect(page.locator('html')).toHaveAttribute('data-design', mode)
      await expect(page.locator('h1')).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `${mode} ${subRoute} should not overflow`).toBeLessThanOrEqual(2)
    }
  }

  // Verify switching all 3 themes directly while viewing /downloads/ and /blog/
  await page.goto('/downloads/?design=cinematic')
  await page.locator('.minimal-nav__actions').getByRole('button', { name: 'Grid' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'grid')
  await expect(page.locator('.sg-grid-backdrop')).toBeAttached()
  await page.locator('.sg-header__actions').getByRole('button', { name: 'Editorial' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'editorial')
  await expect(page.locator('.ed-header')).toBeVisible()

  await page.goto('/blog/?design=editorial')
  await page.locator('.ed-header__right').getByRole('button', { name: 'Obsidian' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  await expect(page.locator('.minimal-nav')).toBeVisible()
})

test('supports query param design selection and stays responsive on mobile without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?design=grid')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'grid')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2)

  // Switch via mobile drawer to Editorial Index
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('dialog', { name: 'Mobile navigation' }).getByRole('button', { name: 'Editorial' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'editorial')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2)

  // Switch via mobile drawer back to Obsidian
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('dialog', { name: 'Mobile navigation' }).getByRole('button', { name: 'Obsidian' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2)
})
