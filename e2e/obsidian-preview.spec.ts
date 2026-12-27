import { test, expect } from '@playwright/test'

// Obsidian is no longer the public theme. These keep its ?design=cinematic preview working.
test('project details open as a focus-managed dialog', async ({ page }) => {
  await page.goto('/?design=cinematic')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  await page.getByRole('button', { name: 'Tour', exact: true }).click()
  await page.locator('.projects-gallery__stage').scrollIntoViewIfNeeded()
  const bounds = await page.locator('.projects-gallery__track').boundingBox()
  if (bounds) await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)

  const trigger = page.getByRole('button', { name: /View details for EverGreen One/i })
  await trigger.click()

  const dialog = page.getByRole('dialog', { name: 'EverGreen One' })
  await expect(dialog).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close project details' })).toBeFocused()

  await page.getByRole('button', { name: 'Close project details' }).click()
  await expect(trigger).toBeFocused()
})

test('projects scroll inside their container without pinning the page', async ({ page }) => {
  await page.goto('/?design=cinematic')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  await page.getByRole('button', { name: 'Tour', exact: true }).click()
  const gallery = page.locator('.projects-gallery__track')
  await page.locator('.projects-gallery__stage').scrollIntoViewIfNeeded()
  expect(await gallery.evaluate((element) => element.scrollWidth > element.clientWidth)).toBeTruthy()

  await page.getByRole('button', { name: 'Next project' }).click()
  await expect(page.locator('.projects-gallery__position')).toContainText('02 / 03')
  const horizontalPosition = await gallery.evaluate((element) => element.scrollLeft)
  expect(horizontalPosition).toBeGreaterThan(0)

  await page.locator('#about').scrollIntoViewIfNeeded()
  await expect(page.locator('#about')).toBeInViewport()
  expect(await gallery.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
})

test('the horizontal project tour wraps from the last project back to the first', async ({ page }) => {
  await page.goto('/?design=cinematic')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  await page.getByRole('button', { name: 'Tour', exact: true }).click()
  const gallery = page.locator('.projects-gallery__track')
  await page.locator('.projects-gallery__stage').scrollIntoViewIfNeeded()
  await gallery.evaluate((element) => {
    const last = element.querySelectorAll<HTMLElement>('.project-card:not([data-loop-clone])')[2]
    element.scrollLeft = last.offsetLeft - (element.clientWidth - last.offsetWidth) / 2
  })
  await expect(page.locator('.projects-gallery__position')).toContainText('03 / 03')
  await page.getByRole('button', { name: 'Next project' }).click()
  await expect(page.locator('.projects-gallery__position')).toContainText('01 / 03')
  await expect.poll(() => gallery.evaluate((element) => element.scrollLeft)).toBe(0)
})

test('project tour auto-plays only while visible and respects reduced motion', async ({ page }) => {
  await page.goto('/?design=cinematic')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')
  await page.getByRole('button', { name: 'Tour', exact: true }).click()
  const gallery = page.locator('.projects-gallery__track')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.mouse.move(0, 0)
  await expect(gallery).toHaveAttribute('data-playing', 'false')
  await gallery.scrollIntoViewIfNeeded()
  await page.mouse.move(page.viewportSize()!.width / 2, 1)
  await expect(gallery).toHaveAttribute('data-playing', 'true')
  const start = await gallery.evaluate((element) => element.scrollLeft)
  await expect.poll(() => gallery.evaluate((element) => element.scrollLeft)).toBeGreaterThan(start + 10)
  await page.getByRole('button', { name: 'Pause project tour' }).click()
  await expect(gallery).toHaveAttribute('data-playing', 'false')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(gallery).toHaveAttribute('data-playing', 'false')
  await expect(page.getByRole('button', { name: 'Pause project tour' })).toBeHidden()
})

test('mobile navigation and skills filter remain operable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?design=cinematic')
  await expect(page.locator('html')).toHaveAttribute('data-design', 'cinematic')

  const menuButton = page.getByRole('button', { name: 'Open navigation' })
  await menuButton.click()
  await expect(page.getByRole('dialog', { name: 'Mobile navigation' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menuButton).toBeFocused()

  const testingFilter = page.getByRole('button', { name: 'Test engineering' })
  await testingFilter.click()
  await expect(page.locator('.skills-marquee__row')).toHaveCount(1)
  await expect(page.locator('.skills-marquee__status')).toContainText('test engineering')
})
