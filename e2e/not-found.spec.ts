import { expect, test } from '@playwright/test'
import { portfolioConfig } from '../src/config/portfolio.config'
import { closestPage } from '../src/lib/closest-page'
import { TRIES, WORLD, advance, newGame, press, release, speedOf, upcomingWord } from '../src/lib/commit-city'
import { getSitePages } from '../src/lib/site-pages'

const MISSING = '/no-such-page/'
const pages = getSitePages(portfolioConfig as Parameters<typeof getSitePages>[0]).flatMap(({ links }) => links)

function seeded(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
}

/** Plays with short taps only, pressing when the next conflict is half a jump away. */
function autoplay(width: number, seed: number, seconds: number, rate = 60) {
  const game = newGame(width)
  const random = seeded(seed)
  for (let frame = 0; frame < seconds * rate && !game.over; frame++) {
    const middle = WORLD.playerX + WORLD.player / 2
    const next = game.conflicts.find((item) => item.x + item.width / 2 > middle)
    if (game.y === 0 && next && next.x + next.width / 2 - middle <= speedOf(game) * 0.31) { press(game); release(game) }
    advance(game, 1 / rate, random)
  }
  return game
}

test('a good player can always clear the game, on a phone and on a wide screen, even at full speed', () => {
  for (const width of [260, 330, 600, 1000, 1500]) for (let seed = 1; seed <= 20; seed++) {
    const game = autoplay(width, seed, 120)
    expect(game.tries, `width ${width}, seed ${seed}, hit something by ${game.time.toFixed(1)}s`).toBe(TRIES)
    expect(game.lines).toBeGreaterThan(20)
  }
})

test('there is always time to react, and a player who never jumps still writes code before the round ends', () => {
  for (const width of [260, 330, 600, 1500]) {
    expect((width - WORLD.playerX - WORLD.player) / speedOf({ width, time: 999 })).toBeGreaterThan(0.45)
    const idle = newGame(width)
    for (let frame = 0; frame < 2400; frame++) advance(idle, 1 / 60, seeded(3))
    expect(idle.over).toBe(true)
    expect(idle.time).toBeGreaterThan(8)
    expect(idle.lines).toBeGreaterThan(0)
  }
})

test('the game runs at the same speed on slow and fast screens', () => {
  const distances = [30, 60, 144].map((rate) => autoplay(600, 5, 30, rate).distance)
  expect(Math.max(...distances) - Math.min(...distances)).toBeLessThan(20)
})

test('most of the game is writing code: several words for every jump, in the right order', () => {
  const game = newGame(600)
  expect([0, 1, 2, 3].map((ahead) => upcomingWord(game, ahead))).toEqual(['const bug', '=', 'find()', 'if (bug)'])
  let conflicts = 0
  const random = seeded(7)
  let last: unknown
  for (let frame = 0; frame < 60 * 60; frame++) {
    game.tries = TRIES
    advance(game, 1 / 60, random)
    const newest = game.conflicts.at(-1)
    if (newest && newest !== last) { conflicts += 1; last = newest }
  }
  expect(conflicts).toBeLessThanOrEqual(20)
  expect(game.words / conflicts).toBeGreaterThan(1.8)
})

test('a mistyped address suggests the page it most likely meant', () => {
  for (const [path, href] of [['/resum/', '/resume/'], ['/project', '/projects/'], ['/projects/evergren/', '/projects/evergreen/'], ['/contact-me', '/#contact'], ['/Skills.html', '/#skills']]) expect(closestPage(path, pages)?.href, path).toBe(href)
  for (const path of ['/', '/zz/', '/wp-login.php', '/guestbook/', '/%E0%A4%A/']) expect(closestPage(path, pages), path).toBeUndefined()
})

test('the 404 page names the address, suggests a page and links onward', async ({ page }) => {
  expect((await page.goto('/resumee/'))!.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('404. Nothing lives here.')
  await expect(page.locator('.lost__path')).toHaveText('/resumee/')
  await page.locator('.lost__guess').getByRole('link', { name: 'Resume' }).click()
  await expect(page).toHaveURL(/\/resume\/$/)
  await page.goto(MISSING)
  await expect(page.locator('.lost__path')).toHaveText(MISSING)
  await expect(page.locator('.lost__guess')).toHaveCount(0)
})

test('a very long or odd address does not break the 404 page on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const path of [`/${'x'.repeat(300)}/`, '/%3Cscript%3Ealert(1)%3C/script%3E/']) {
    await page.goto(path)
    await expect(page.locator('.lost__path')).not.toBeEmpty()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  }
})

test('Find a page accepts spaces on the 404 page, and the game stays still', async ({ page }) => {
  await page.goto(MISSING)
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')
  const search = page.getByPlaceholder('Type a name')
  await search.pressSequentially('how i test')
  await expect(search).toHaveValue('how i test')
  await expect(page.locator('.city__stage')).toHaveAttribute('data-phase', 'ready')
})

test('the game starts, ends, keeps the best score and can be played again', async ({ page }) => {
  test.slow() // plays a whole round
  await page.goto(MISSING)
  const stage = page.locator('.city__stage')
  await page.getByRole('button', { name: 'Start the game' }).click()
  await expect(stage).toBeFocused()
  // A jump pressed at the very moment the round ends must not skip the result.
  await stage.evaluate((box) => new MutationObserver((_, watcher) => {
    if (box.getAttribute('data-phase') !== 'over') return
    watcher.disconnect()
    box.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true }))
    box.setAttribute('data-late-jump', 'sent')
  }).observe(box, { attributes: true }))
  await expect(stage).toHaveAttribute('data-phase', 'over', { timeout: 25_000 })
  await expect(stage).toHaveAttribute('data-late-jump', 'sent')
  await expect(stage).toHaveAttribute('data-phase', 'over')
  await expect(page.locator('.city').getByRole('status')).toContainText('Round over.')
  const best = await page.getByTestId('city-best').textContent()
  expect(Number(best)).toBeGreaterThan(0)
  await page.reload()
  await expect(page.getByTestId('city-best')).toHaveText(best!)
  await stage.focus()
  await page.keyboard.press('Space')
  await expect(stage).toHaveAttribute('data-phase', 'playing')
})

test('the game pauses with Escape, the button, and when the visitor moves elsewhere', async ({ page }) => {
  await page.goto(MISSING)
  const stage = page.locator('.city__stage')
  const score = page.getByTestId('city-score')
  await page.getByRole('button', { name: 'Start the game' }).click()
  for (const pause of [
    () => page.keyboard.press('Escape'),
    () => page.getByRole('button', { name: 'Pause' }).click(),
    () => page.keyboard.press('Control+k'),
  ]) {
    await pause()
    await expect(stage).toHaveAttribute('data-phase', 'paused')
    const before = await score.textContent()
    await page.waitForTimeout(250)
    await expect(score).toHaveText(before!)
    if (await page.getByRole('dialog').count()) break
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(stage).toHaveAttribute('data-phase', 'playing')
  }
})

test('the game works by touch on a phone without moving the page', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto(MISSING)
  await page.getByRole('button', { name: 'Start the game' }).tap()
  const stage = page.locator('.city__stage')
  await expect(stage).toHaveAttribute('data-phase', 'playing')
  const top = await page.evaluate(() => window.scrollY)
  const before = await page.locator('.city canvas').screenshot()
  await stage.tap()
  await page.waitForTimeout(150)
  expect((await page.locator('.city canvas').screenshot()).equals(before)).toBe(false)
  expect(await page.evaluate(() => window.scrollY)).toBe(top)
  await expect(stage).toHaveAttribute('data-phase', 'playing')
  await context.close()
})
