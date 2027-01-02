import { rmSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { portfolioConfig } from '../src/config/portfolio.config'
import { puzzles, type Puzzle } from '../src/config/puzzles'
import { closestPage } from '../src/lib/closest-page'
import { LEVELS, STAR, asCode, makeCities, points, scoreCities, walk, type City, type Plan, type Turn } from '../src/lib/city-plan'
import { TRIES, check, expectedOutput, newRound, scoreRound, type Answer } from '../src/lib/commit-city'
import { getSitePages } from '../src/lib/site-pages'
import { borrowLocalData } from './local-data'

const MISSING = '/no-such-page/'
const pages = getSitePages(portfolioConfig as Parameters<typeof getSitePages>[0]).flatMap(({ links }) => links)

const rightPick = ({ kind, code, answer }: Puzzle) => kind === 'order' ? code.map((_, index) => index).join('') : String(answer)
const wrongPick = (puzzle: Puzzle) => puzzle.kind === 'order' ? puzzle.code.map((_, index) => index).reverse().join('') : String(puzzle.answer === 0 ? 1 : 0)
const solve = (count: number): Answer[] => puzzles.slice(0, count).map((puzzle) => ({ id: puzzle.id, picks: [rightPick(puzzle)] }))

// Scores of these tests stay out of the real score board. The test of the board itself uses its own browser window.
test.beforeEach(({ page }) => page.route('**/api/scores/**', (route) => route.fulfill({ json: { available: false } })))

/** Answers the question on screen like a visitor: by clicking. */
async function answer(page: Page, pickFor: (puzzle: Puzzle) => string) {
  const id = await page.locator('[data-question]').getAttribute('data-question')
  const puzzle = puzzles.find((item) => item.id === id)!
  const pick = pickFor(puzzle)
  if (puzzle.kind === 'bug') await page.locator('.city__code button').nth(Number(pick)).click()
  else for (const index of puzzle.kind === 'order' ? [...pick] : [pick]) {
    const text = (puzzle.kind === 'order' ? puzzle.code : puzzle.options!)[Number(index)]
    const buttons = page.locator('.city__options button')
    const at = await buttons.locator('code').evaluateAll((codes, wanted) => codes.findIndex((code) => code.textContent === wanted), text)
    await buttons.nth(at).click()
  }
  return puzzle
}

async function openExpert(page: Page) {
  await page.getByRole('button', { name: 'Try the expert round' }).click()
  await page.getByRole('button', { name: 'Start coding' }).click()
}

const NAMES = { U: 'Up', D: 'Down', L: 'Left', R: 'Right' }
const solveCities = (seed: number, count: number): Turn[] => makeCities(seed).slice(0, count).map(({ solution }) => ({ plan: solution, misses: 0 }))

async function currentCity(page: Page): Promise<City> {
  const game = page.locator('.lamps')
  return makeCities(Number(await game.getAttribute('data-seed')))[Number(await game.getAttribute('data-level'))]
}

/** Plans a route with the arrow buttons and presses Go. */
async function drive(page: Page, { cards, star }: Plan) {
  for (let left = await page.locator('.lamps__plan button').count(); left > 0; left--) await page.locator('.lamps__plan button').first().click()
  for (const way of cards) await page.getByRole('group', { name: 'Add an arrow' }).getByRole('button', { name: NAMES[way as keyof typeof NAMES] }).click()
  if (star && await page.getByRole('button', { name: `Star: ${NAMES[star]}` }).getAttribute('aria-pressed') === 'false') await page.getByRole('button', { name: `Star: ${NAMES[star]}` }).click()
  await page.getByRole('button', { name: 'Go', exact: true }).click()
}

/** One arrow that does not solve the city. */
const wrongPlan = (city: City): Plan => ({ cards: 'UDLR'.split('').find((way) => walk(city, { cards: way, star: '' }).end !== 'won')!, star: '' })

test('every city can be solved, needs the whole plan, and is the same for the same seed', () => {
  for (let seed = 0; seed < 60; seed++) {
    const cities = makeCities(seed * 7919)
    expect(cities).toHaveLength(LEVELS)
    for (const city of cities) {
      const { steps, end } = walk(city, city.solution)
      expect(end).toBe('won')
      expect(city.solution.cards).toHaveLength(city.slots)
      if (city.stage > 1) expect(steps.length, 'the plan really repeats').toBeGreaterThan(city.slots)
      if (city.stage === 3) expect(steps.some(({ card }) => card === STAR), 'a star is really used').toBe(true)
      expect(city.lamps.concat(city.start).some((cell) => city.blocks.includes(cell))).toBe(false)
    }
  }
  expect(makeCities(7)).toEqual(makeCities(7))
  expect(makeCities(7)).not.toEqual(makeCities(8))
})

test('lamp scores are worked out again from the plans, so a made-up game gets nothing', () => {
  expect(scoreCities(7, solveCities(7, LEVELS))).toEqual({ score: 4 * 10 + 4 * 20 + 4 * 30 })
  const [first] = solveCities(7, 1)
  expect(scoreCities(7, [{ ...first, misses: 1 }])).toEqual({ score: 6 })
  expect(scoreCities(7, [{ plan: null, misses: 3 }])).toEqual({ score: 0 })
  const cheats: [unknown, unknown][] = [
    ['7', []], [-1, []], [1.5, []], [7, null], [7, [null]], [7, [{}]], [7, [{ plan: first.plan, misses: -1 }]],
    [7, [{ plan: { cards: 'X', star: '' }, misses: 0 }]], [7, [{ plan: { cards: 'U'.repeat(500), star: '' }, misses: 0 }]],
    [7, [{ plan: wrongPlan(makeCities(7)[0]), misses: 0 }]], [7, [{ plan: { ...first.plan, star: 'U' }, misses: 0 }]], [7, [...solveCities(7, LEVELS), first]],
  ]
  for (const [seed, turns] of cheats) expect(scoreCities(seed, turns), JSON.stringify(turns)).toBeNull()
})

test('the lamp game can be played from the first city to the last, without a word about code before the end', async ({ page }) => {
  test.slow() // G walks through all twelve cities
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(MISSING)
  const game = page.locator('.city')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  let total = 0
  let last: City | undefined
  for (let level = 0; level < LEVELS; level++) {
    await expect(page.getByTestId('city-level')).toHaveText(String(level + 1))
    expect(await game.innerText()).not.toMatch(/\b(cod(e|ing)|program\w*|loop|function)\b/i)
    const city = last = await currentCity(page)
    await drive(page, city.solution)
    await expect(page.getByRole('heading', { name: 'The lamps are on' })).toBeVisible({ timeout: 20_000 })
    total += points(city.stage, { plan: city.solution, misses: 0 })
    await expect(page.getByTestId('city-score')).toHaveText(String(total))
    await page.getByRole('button', { name: level + 1 < LEVELS ? 'Next city' : 'See my score' }).click()
  }
  await expect(page.locator('.city__title')).toContainText(`You scored ${total} points.`)
  await expect(page.locator('.lamps__code')).toHaveText(asCode(last!))
  await page.reload()
  await expect(page.getByTestId('city-best')).toHaveText(String(total))
  expect(errors).toEqual([])
})

test('a wrong route says what happened, costs points, and after three the game offers help', async ({ page }) => {
  await page.goto(MISSING)
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  const city = await currentCity(page)
  const message = page.locator('.lamps__message')
  for (let miss = 1; miss <= 3; miss++) {
    await expect(page.getByRole('button', { name: 'Show me' })).toHaveCount(0)
    await drive(page, wrongPlan(city))
    await expect(message).toHaveText(/^(Bump! Arrow 1 ran into (a building|the edge of the city)|Almost\. .+ still dark)/)
  }
  await page.getByRole('button', { name: 'Show me' }).click()
  await expect(message).toHaveText('That is one way to do it. The next one is yours.')
  await expect(page.getByTestId('city-score')).toHaveText('0')
  await page.getByRole('button', { name: 'Next city' }).click()
  const second = await currentCity(page)
  await drive(page, wrongPlan(second))
  await expect(message).toHaveAttribute('data-state', 'wrong')
  await drive(page, second.solution)
  await expect(page.getByTestId('city-score')).toHaveText('6')
})

test('the lamp game fits a small phone and works with the keyboard alone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(MISSING)
  await page.getByRole('button', { name: 'Play', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.city__ask')).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  const small = await page.locator('.lamps button').evaluateAll((buttons) => buttons.filter((button) => button.getBoundingClientRect().height < 44 || button.getBoundingClientRect().width < 44).length)
  expect(small).toBe(0)
  const { solution } = await currentCity(page)
  for (const way of solution.cards) {
    await page.getByRole('group', { name: 'Add an arrow' }).getByRole('button', { name: NAMES[way as keyof typeof NAMES] }).focus()
    await page.keyboard.press('Enter')
  }
  await page.getByRole('button', { name: 'Go', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.lamps__map')).toBeInViewport({ ratio: 0.9 })
  await expect(page.getByRole('button', { name: 'Next city' })).toBeFocused()
})

test('the question bank covers every level and language, and a round goes from beginner to advanced', () => {
  for (const level of [1, 2, 3]) for (const lang of ['JavaScript', 'Python', 'SQL']) expect(puzzles.filter((item) => item.level === level && item.lang === lang).length, `${lang} level ${level}`).toBeGreaterThan(1)
  for (const kind of ['fill', 'order', 'output', 'bug']) expect(puzzles.filter((item) => item.kind === kind).length, kind).toBeGreaterThan(4)
  const round = newRound()
  expect(round.slice(0, 15).map(({ puzzle }) => puzzle.level)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3])
  expect(new Set(round.map(({ puzzle }) => puzzle.id)).size).toBe(puzzles.length)
  for (const { puzzle, shown } of round) if (puzzle.kind === 'order') expect(check(puzzle, shown.join('')).right, puzzle.id).toBe(false)
})

test('only answers from a possible round get a score', () => {
  const [one, two] = puzzles
  expect(scoreRound(solve(2))).toEqual({ score: 20, solved: 2, misses: 0 })
  expect(scoreRound([{ id: one.id, picks: [wrongPick(one), rightPick(one)] }])).toEqual({ score: 5, solved: 1, misses: 1 })
  const cheats: unknown[] = [
    null, 'x', [{ id: 'made-up', picks: ['0'] }], [{ id: one.id, picks: [] }], [{ id: one.id, picks: ['999'] }], [null],
    [...solve(1), ...solve(1)],
    [{ id: one.id, picks: [rightPick(one), rightPick(one)] }],
    [{ id: one.id, picks: [wrongPick(one)] }, { id: two.id, picks: [rightPick(two)] }],
    [{ id: one.id, picks: Array(TRIES).fill(wrongPick(one)).concat(rightPick(one)) }],
  ]
  for (const cheat of cheats) expect(scoreRound(cheat), JSON.stringify(cheat)).toBeNull()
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
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toHaveCount(1)
})

test('a right answer shows the output, and a wrong one shows the real error and takes a try', async ({ page }) => {
  await page.goto(MISSING)
  await openExpert(page)
  const output = page.locator('.city__output')
  const first = await answer(page, wrongPick)
  const wrong = check(first, wrongPick(first)).output
  if (wrong) await expect(output.getByRole('status')).toHaveText(wrong)
  await expect(page.getByTestId('city-tries')).toHaveText('2')
  await expect(page.getByTestId('city-score')).toHaveText('0')
  await answer(page, rightPick)
  await expect(output.getByRole('status')).toHaveText(expectedOutput(first))
  await expect(output).toContainText(first.why)
  await expect(page.getByTestId('city-score')).toHaveText('5')
  await expect(page.getByRole('button', { name: 'Next question' })).toBeFocused()
})

test('every kind of question can be played to the end, and the best score stays after a refresh', async ({ page }) => {
  test.slow() // answers all the questions
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(MISSING)
  await openExpert(page)
  for (let index = 0; index < puzzles.length; index++) {
    const puzzle = await answer(page, rightPick)
    await expect(page.locator('.city__output').getByRole('status'), puzzle.id).toHaveText(expectedOutput(puzzle))
    await page.getByRole('button', { name: 'Next question' }).click()
  }
  const total = scoreRound(solve(puzzles.length))!.score
  await expect(page.locator('.city__title')).toHaveText(`You solved all ${puzzles.length} questions: ${total} points.`)
  await page.reload()
  await page.getByRole('button', { name: 'Try the expert round' }).click()
  await expect(page.getByTestId('city-best')).toHaveText(String(total))
  expect(errors).toEqual([])
})

test('three mistakes end the round, show the answer, and a new round starts clean', async ({ page }) => {
  await page.goto(MISSING)
  await openExpert(page)
  for (let miss = 0; miss < TRIES; miss++) {
    const puzzle = await answer(page, wrongPick)
    if (miss === TRIES - 1) { await expect(page.locator('.city__output')).toContainText('No tries left.'); break }
    await answer(page, () => rightPick(puzzle))
    await page.getByRole('button', { name: 'Next question' }).click()
  }
  await expect(page.getByTestId('city-tries')).toHaveText('0')
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(page.getByTestId('city-tries')).toHaveText('3')
  await expect(page.getByTestId('city-score')).toHaveText('0')
})

test('the game can be played with the keyboard alone', async ({ page }) => {
  await page.goto(MISSING)
  await page.getByRole('button', { name: 'Try the expert round' }).click()
  await page.getByRole('button', { name: 'Start coding' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.city__ask')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('.city button:focus')).toHaveCount(1)
})

test('the game fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(MISSING)
  await openExpert(page)
  for (let index = 0; index < 6; index++) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    await answer(page, rightPick)
    await page.getByRole('button', { name: 'Next question' }).click()
  }
})

test('without storage the score board stays away instead of showing wrong scores', async ({ page }) => {
  await page.goto(MISSING)
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Top scores' })).toHaveCount(0)
})

test('six players on different connections share one top five that never shows an address', async ({ request, browser, baseURL }) => {
  test.slow()
  test.skip(!(await (await request.get('/api/scores/')).json()).available, 'Needs storage: run against the dev server')
  const restore = await borrowLocalData()
  const as = (ip: string) => ({ 'x-forwarded-for': ip })
  const play = async (ip: string, count: number) => (await request.post('/api/scores/', { headers: as(ip), data: { game: 'city', seed: 7, turns: solveCities(7, count) } })).json()
  try {
    rmSync('.portfolio-data', { recursive: true, force: true }) // restored at the end
    await Promise.all([4, 9, 2, 7, 5, 11].map((count, index) => play(`203.0.113.${index + 1}`, count)))
    const score = (count: number) => scoreCities(7, solveCities(7, count))!.score
    // A lower score later does not replace the best one.
    const again = await play('203.0.113.6', 1)
    expect(again.you).toMatchObject({ score: score(11), rank: 1 })
    expect((await request.post('/api/scores/', { headers: as('203.0.113.3'), data: { game: 'city', seed: 7, turns: solveCities(7, 1), score: 99999 } })).ok()).toBe(true)
    expect((await request.post('/api/scores/', { headers: as('203.0.113.3'), data: { score: 99999 } })).status()).toBe(422)
    const reply = await (await request.get('/api/scores/', { headers: as('203.0.113.3') })).text()
    const board = JSON.parse(reply)
    expect(board.top.map((row: { score: number }) => row.score)).toEqual([11, 9, 7, 5, 4].map(score))
    expect(board.you).toMatchObject({ score: score(2), rank: 6 })
    expect(board.players).toBe(6)
    expect(reply).not.toContain('203.0.113')
    // The expert round has a board of its own.
    const expert = await (await request.post('/api/scores/', { headers: as('203.0.113.3'), data: { game: 'code', answers: solve(3) } })).json()
    expect(expert).toMatchObject({ players: 1, you: { score: scoreRound(solve(3))!.score, rank: 1 } })
    expect((await (await request.get('/api/scores/?game=city')).json()).players).toBe(6)
    const context = await browser.newContext({ baseURL, extraHTTPHeaders: as('203.0.113.6') })
    const page = await context.newPage()
    await page.goto(MISSING)
    for (let visit = 0; visit < 2; visit++) {
      await expect(page.locator('.city__board li')).toHaveCount(5)
      await expect(page.locator('.city__board li').first()).toContainText(/\(you\)/)
      await expect(page.getByTestId('city-best')).toHaveText(String(score(11)))
      await page.reload()
    }
    await context.close()
  } finally { restore() }
})

test('a player is recognised by network, and the address cannot be read from the id', async () => {
  const secret = process.env.JWT_SECRET
  process.env.JWT_SECRET = 'test-secret'
  try {
    const { playerId, playerName } = await import('../src/lib/server/player')
    const id = playerId('203.0.113.9')!
    expect(id).toMatch(/^[0-9a-f]{24}$/)
    expect(playerId('::ffff:203.0.113.9')).toBe(id)
    expect(playerId('203.0.113.10')).not.toBe(id)
    expect(playerId('2001:db8:1:2:aaaa::1')).toBe(playerId('2001:db8:1:2:bbbb::7'))
    expect(playerId('2001:db8:1:3::1')).not.toBe(playerId('2001:db8:1:2::1'))
    expect(playerName(id)).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/)
  } finally {
    if (secret === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = secret
  }
})

test('online storage gets the right commands, and only ever raises a score', async () => {
  const sent: unknown[] = []
  const realFetch = globalThis.fetch
  process.env.KV_REST_API_URL = 'https://kv.test'
  process.env.KV_REST_API_TOKEN = 'token'
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    const commands = JSON.parse(String(init.body)) as string[][]
    sent.push([url, ...commands])
    const replies: Record<string, unknown> = { ZADD: 1, ZREVRANGE: ['b', '70', 'a', '40'], ZSCORE: '40', ZREVRANK: 1, ZCARD: 2 }
    return Response.json(commands.map(([name]) => ({ result: replies[name] })))
  }) as typeof fetch
  try {
    const { raiseScore, readScores } = await import('../src/lib/admin/storage')
    await raiseScore('city', 'a', 40)
    expect(sent[0]).toEqual(['https://kv.test/pipeline', ['ZADD', 'game:scores:city', 'GT', 40, 'a']])
    expect(await readScores('city', 'a')).toEqual({ top: [{ player: 'b', score: 70 }, { player: 'a', score: 40 }], you: { score: 40, rank: 2 }, players: 2 })
  } finally {
    globalThis.fetch = realFetch
    delete process.env.KV_REST_API_URL
    delete process.env.KV_REST_API_TOKEN
  }
})
