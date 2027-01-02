import { rmSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { portfolioConfig } from '../src/config/portfolio.config'
import { LESSONS, TOPICS, explainError } from '../src/config/lessons'
import { results } from '../src/config/puzzle-results'
import { puzzles, type Puzzle } from '../src/config/puzzles'
import { closestPage } from '../src/lib/closest-page'
import { TRIES, check, expectedOutput, newRound, scoreRound, topicOf, type Answer } from '../src/lib/commit-city'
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

test('the question bank covers every level and language, and a round goes from beginner to advanced', () => {
  for (const level of [1, 2, 3]) for (const lang of ['JavaScript', 'Python', 'SQL']) expect(puzzles.filter((item) => item.level === level && item.lang === lang).length, `${lang} level ${level}`).toBeGreaterThan(1)
  for (const kind of ['fill', 'order', 'output', 'bug']) expect(puzzles.filter((item) => item.kind === kind).length, kind).toBeGreaterThan(4)
  const round = newRound()
  expect(round.slice(0, 15).map(({ puzzle }) => puzzle.level)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3])
  expect(new Set(round.map(({ puzzle }) => puzzle.id)).size).toBe(puzzles.length)
  for (const { puzzle, shown } of round) if (puzzle.kind === 'order') expect(check(puzzle, shown.join('')).right, puzzle.id).toBe(false)
})

test('every topic has questions and a lesson, and every error is explained in plain words', () => {
  for (const topic of Object.keys(TOPICS) as (keyof typeof TOPICS)[]) {
    const round = newRound({ topic })
    expect(round.length, topic).toBeGreaterThanOrEqual(6)
    expect(round.every(({ puzzle }) => topicOf(puzzle) === topic)).toBe(true)
    expect(round.map(({ puzzle }) => puzzle.level), 'easy questions first').toEqual(round.map(({ puzzle }) => puzzle.level).sort())
  }
  expect(newRound({ topic: 'oop' }).length).toBeGreaterThanOrEqual(15)
  expect(newRound({ topic: 'dsa' }).length).toBeGreaterThanOrEqual(19)
  for (const idea of Object.keys(LESSONS)) expect(puzzles.some((puzzle) => puzzle.idea === idea), `${idea} is used`).toBe(true)
  for (const puzzle of puzzles) {
    expect(puzzle.hint, puzzle.id).toBeTruthy()
    for (const output of Object.values(results[puzzle.id].runs)) if (/(^|\n)\w*Error(: |$)/.test(output)) expect(explainError(output), `${puzzle.id}: ${output}`).toBeTruthy()
  }
})

test('only answers from a possible round get a score', () => {
  const [one, two] = puzzles
  expect(scoreRound(solve(2))).toEqual({ score: 20, solved: 2, misses: 0, tries: 3, streak: 2 })
  expect(scoreRound([{ id: one.id, picks: [wrongPick(one), rightPick(one)] }])).toEqual({ score: 5, solved: 1, misses: 1, tries: 2, streak: 0 })
  expect(scoreRound([{ id: one.id, picks: [rightPick(one)], hint: true }]), 'a hint halves the points').toMatchObject({ score: 5, tries: 3, streak: 0 })
  const missed = { id: one.id, picks: [wrongPick(one), rightPick(one)] }
  expect(scoreRound([missed, ...solve(4).slice(1)]), 'three in a row give one try back').toMatchObject({ misses: 1, tries: 3, streak: 3 })
  expect(scoreRound(solve(6))!.tries, 'never more than three').toBe(3)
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
  await expect(page.getByRole('button', { name: 'Start coding' })).toHaveCount(1)
})

test('a right answer shows the output, and a wrong one shows the real error and takes a try', async ({ page }) => {
  await page.goto(MISSING)
  await page.getByRole('button', { name: 'Start coding' }).click()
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

for (const [topic, name] of Object.entries(TOPICS)) test(`every question about ${name} can be played, and the best score stays after a refresh`, async ({ page }) => {
  test.slow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/api/scores/**', (route) => route.fulfill({ json: { available: false } }))
  await page.goto(MISSING)
  await page.getByRole('button', { name: new RegExp(`^${name}`) }).click()
  const all = puzzles.filter((puzzle) => topicOf(puzzle) === topic)
  for (let index = 0; index < all.length; index++) {
    const puzzle = await answer(page, rightPick)
    await expect(page.locator('.city__output').getByRole('status'), puzzle.id).toHaveText(expectedOutput(puzzle))
    await page.getByRole('button', { name: index + 1 < all.length ? 'Next question' : 'See my result' }).click()
  }
  const total = all.reduce((sum, { level }) => sum + level * 10, 0)
  await expect(page.locator('.city__title')).toHaveText(`You solved all ${all.length} questions: ${total} points.`)
  await page.reload()
  await expect(page.getByTestId('city-best')).toHaveText(String(total))
  await expect(page.getByRole('button', { name: new RegExp(`^${name}`) })).toContainText(`${all.length} of ${all.length} solved`)
  expect(errors).toEqual([])
})

test('three mistakes end the round, show the answer, and a new round starts clean', async ({ page }) => {
  await page.goto(MISSING)
  await page.getByRole('button', { name: 'Start coding' }).click()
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
  await page.getByRole('button', { name: 'Start coding' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.city__ask')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('.city button:focus')).toHaveCount(1)
})

test('the game fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(MISSING)
  await page.getByRole('button', { name: 'Start coding' }).click()
  for (let index = 0; index < 6; index++) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    await answer(page, rightPick)
    await page.getByRole('button', { name: 'Next question' }).click()
  }
})

test('without storage the score board stays away instead of showing wrong scores', async ({ page }) => {
  await page.goto(MISSING)
  await expect(page.getByRole('button', { name: 'Start coding' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Top scores' })).toHaveCount(0)
})

test('six players on different connections share one top five that never shows an address', async ({ request, browser, baseURL }) => {
  test.slow()
  test.skip(!(await (await request.get('/api/scores/')).json()).available, 'Needs storage: run against the dev server')
  const restore = await borrowLocalData()
  const as = (ip: string) => ({ 'x-forwarded-for': ip })
  const play = async (ip: string, count: number) => (await request.post('/api/scores/', { headers: as(ip), data: { answers: solve(count) } })).json()
  try {
    rmSync('.portfolio-data', { recursive: true, force: true }) // restored at the end
    await Promise.all([4, 9, 2, 7, 5, 11].map((count, index) => play(`203.0.113.${index + 1}`, count)))
    const score = (count: number) => scoreRound(solve(count))!.score
    // A lower score later does not replace the best one.
    const again = await play('203.0.113.6', 1)
    expect(again.you).toMatchObject({ score: score(11), rank: 1 })
    expect((await request.post('/api/scores/', { headers: as('203.0.113.3'), data: { answers: solve(1), score: 99999 } })).ok()).toBe(true)
    expect((await request.post('/api/scores/', { headers: as('203.0.113.3'), data: { score: 99999 } })).status()).toBe(422)
    const reply = await (await request.get('/api/scores/', { headers: as('203.0.113.3') })).text()
    const board = JSON.parse(reply)
    expect(board.top.map((row: { score: number }) => row.score)).toEqual([11, 9, 7, 5, 4].map(score))
    expect(board.you).toMatchObject({ score: score(2), rank: 6 })
    expect(board.players).toBe(6)
    expect(reply).not.toContain('203.0.113')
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
    await raiseScore('a', 40)
    expect(sent[0]).toEqual(['https://kv.test/pipeline', ['ZADD', 'game:scores', 'GT', 40, 'a']])
    expect(await readScores('a')).toEqual({ top: [{ player: 'b', score: 70 }, { player: 'a', score: 40 }], you: { score: 40, rank: 2 }, players: 2 })
  } finally {
    globalThis.fetch = realFetch
    delete process.env.KV_REST_API_URL
    delete process.env.KV_REST_API_TOKEN
  }
})

test('a mistake teaches: the hint, the lesson, and a round to practise it again', async ({ page }) => {
  await page.goto(MISSING)
  await page.getByRole('button', { name: /^DSA/ }).click()
  const teach = page.locator('.city__teach')
  await expect(teach).toHaveCount(0)
  const puzzle = await answer(page, wrongPick)
  expect(topicOf(puzzle)).toBe('dsa')
  await expect(teach).toContainText(puzzle.hint)
  await expect(teach).toContainText(LESSONS[puzzle.idea].text)
  for (let miss = 1; miss < TRIES; miss++) {
    await answer(page, rightPick)
    await expect(teach).toHaveCount(0)
    await page.getByRole('button', { name: 'Next question' }).click()
    await answer(page, wrongPick)
  }
  await expect(page.locator('.city__review')).toContainText(LESSONS[puzzle.idea].text)
  await page.getByRole('button', { name: 'Practise my mistakes (3)' }).click()
  await expect(page.locator('.city__meta')).toContainText('Question 1 of 3')
  await expect(page.getByTestId('city-tries')).toHaveText('3')
})

test('a hint can be asked for before answering and halves the points', async ({ page }) => {
  await page.goto(MISSING)
  await page.getByRole('button', { name: /^OOP/ }).click()
  await page.getByRole('button', { name: 'Give me a hint' }).click()
  const puzzle = await answer(page, rightPick)
  await expect(page.getByTestId('city-score')).toHaveText(String(puzzle.level * 5))
  await expect(page.getByTestId('city-tries')).toHaveText('3')
  await page.reload()
  await expect(page.getByRole('button', { name: /^OOP/ })).toContainText('1 of 15 solved')
})
