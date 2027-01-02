import { test, expect, type Page } from '@playwright/test'
import { portfolioConfig } from '../src/config/portfolio.config'
import { countMonths, formatCertificationDates, formatDuration } from '../src/lib/portfolio-helpers'

test('opens on the Editorial theme with a specific hero and no theme switcher', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Gokul Senthilkumar/)
  await expect(page.locator('html')).toHaveAttribute('data-design', 'editorial')
  await expect(page.getByRole('heading', { level: 1, name: 'I test the seams. Then I build.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'See the work' })).toHaveAttribute('href', '#projects')
  await expect(page.getByRole('button', { name: /Obsidian|Grid/ })).toHaveCount(0)
})

test('the server already sends the Editorial theme, so nothing flashes on load', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('data-design="editorial"')
  expect(html).toContain('ed-hero__title')
})

test('primary navigation points to sections in reading order', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Primary navigation' })
  const targets = ['projects', 'about', 'skills', 'research', 'contact']
  for (const id of targets) await expect(nav.locator(`a[href="/#${id}"]`)).toHaveCount(1)
  const tops = await page.evaluate((ids) => ids.map((id) => document.getElementById(id)!.getBoundingClientRect().top), targets)
  expect([...tops].sort((a, b) => a - b)).toEqual(tops)
  await nav.getByRole('link', { name: 'Work' }).click()
  await expect(page).toHaveURL(/#projects$/)
})

/** Opens the menu the way a visitor does, and checks where each section lands. */
async function sectionMenu(page: Page, width: number) {
  await page.setViewportSize({ width, height: 850 })
  const phone = width < 960
  const nav = page.getByRole('navigation', { name: phone ? 'Mobile sections' : 'Primary navigation' })
  return {
    open: async (label: string) => {
      if (phone) await page.getByRole('button', { name: 'Open navigation' }).click()
      await nav.getByRole('link', { name: label, exact: true }).click()
    },
    toTop: () => page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })),
    // The section must land right below the header, with nothing of the previous one showing.
    expectAt: async (id: string) => {
      await expect(page).toHaveURL(new RegExp(`/#${id}$`))
      await expect.poll(() => page.evaluate((target) => {
        const gap = Math.abs(document.getElementById(target)!.getBoundingClientRect().top - document.querySelector('.ed-header-wrap')!.getBoundingClientRect().bottom)
        const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
        return gap <= 2 || (atPageEnd && gap < 60)
      }, id), { message: `${id} should be right below the header` }).toBe(true)
    },
  }
}

for (const { name, width } of [{ name: 'desktop', width: 1440 }, { name: 'phone', width: 390 }]) {
  for (const [label, id] of [['Work', 'projects'], ['Experience', 'about'], ['Skills', 'skills'], ['Research', 'research'], ['Contact', 'contact']]) {
    test(`the ${label} link works on every click on ${name}`, async ({ page }) => {
      const { open, toTop, expectAt } = await sectionMenu(page, width)
      await page.goto('/')
      for (let click = 0; click < 2; click++) { await toTop(); await open(label); await expectAt(id) }
    })
  }

  test(`section links work from the hero, after a refresh and from another page on ${name}`, async ({ page }) => {
    const { open, toTop, expectAt } = await sectionMenu(page, width)
    await page.goto('/')
    const work = page.getByRole('link', { name: 'See the work' })
    await work.click(); await expectAt('projects')
    await toTop()
    await work.click(); await expectAt('projects')
    // After a refresh the address already has the section in it.
    await toTop(); await open('Contact'); await expectAt('contact')
    await page.reload(); await toTop()
    await open('Contact'); await expectAt('contact')
    // From another page.
    await page.goto('/resume/')
    await open('Skills'); await expectAt('skills')
    await page.goBack(); await expect(page).toHaveURL(/\/resume\/?$/)
  })
}

test('selected work, research and credentials are shown', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.ed-feature h3')).toHaveText(['EverGreen One', 'GrowthTrack Ultimate', 'Nexora'])
  await expect(page.locator('#research').getByRole('heading', { level: 2 })).toContainText('Advancing Forex Prediction')
  await expect(page.locator('body')).not.toContainText(/IEEE|CIFEr/)
  await expect(page.locator('#research table tbody tr').first()).toContainText('No change')
  await expect(page.getByText('Microsoft Certified: Azure Data Scientist Associate')).toBeVisible()
})

test('selected work shows real screens, and never concept art', async ({ page }) => {
  await page.goto('/')
  const featured = portfolioConfig.projects.filter((project) => project.featured)
  expect(featured.map((project) => project.mediaType)).toEqual(['screenshot', 'screenshot', 'screenshot'])
  await expect(page.locator('.ed-feature__shot img:visible')).toHaveCount(3)
  for (const shot of await page.locator('.ed-feature__shot img:visible').all()) {
    await shot.scrollIntoViewIfNeeded()
    await expect.poll(() => shot.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  }
})

for (const width of [1440, 1024, 768, 390]) {
  test(`header, headings and footer share one left edge at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const edges = await page.evaluate(() => ['.ed-brand', '.ed-hero__title', ...['projects', 'about', 'skills', 'research', 'contact'].map((id) => `#${id} h2`), '.ed-footer__name', '.ed-footer__base p']
      .map((selector) => Math.round(document.querySelector(selector)!.getBoundingClientRect().left)))
    expect(Math.max(...edges) - Math.min(...edges), edges.join(', ')).toBeLessThanOrEqual(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })
}

test('the full list shows every project once, newest first, with its stage', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /See all 13 projects/ }).click()
  await expect(page).toHaveURL(/\/projects\/$/)
  const rows = page.locator('.ed-timeline li')
  await expect(rows).toHaveCount(portfolioConfig.projects.length)
  const expected = [...portfolioConfig.projects].sort((a, b) => b.date.localeCompare(a.date)).map((project) => project.title)
  await expect(rows.locator('h2')).toHaveText(expected)
  for (const state of await rows.locator('.ed-timeline__state strong').allTextContents()) expect(state).not.toBe('')
})

test('total experience skips gaps and counts overlapping jobs once', () => {
  const now = new Date('2026-12-27T12:00:00Z')
  const jobs = portfolioConfig.experiences.map((job) => job.period)
  expect(formatDuration(countMonths(jobs, now))).toBe('2 years 9 months')
  expect(countMonths([...jobs, { start: '2024-09-01', end: '2025-03-31' }], now)).toBe(countMonths(jobs, now))
  expect(formatDuration(countMonths([{ start: '2023-06-01', end: '2023-10-31' }], now))).toBe('5 months')
  expect(formatDuration(countMonths([{ start: '2024-08-01', end: '2025-07-31' }], now))).toBe('1 year')
  expect(countMonths([{ start: '2027-02-01', present: true }], now)).toBe(0)
})

test('the experience total and where each skill was used are shown', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.ed-exp-total')).toContainText(/\d years? .*of work experience at 2 companies: .+ full-time and .+ in internships\./)
  await expect(page.locator('#skills li', { hasText: 'Selenium' })).toContainText('CloudAssert internship and current role')
})

test('the contact letter is addressed, and the email address stays on one line', async ({ page }) => {
  await page.goto('/')
  const letter = page.locator('#contact form')
  await expect(letter).toContainText(portfolioConfig.personal.name)
  for (const width of [1440, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 850 })
    const lines = await page.locator('#contact').getByRole('link', { name: portfolioConfig.personal.email }).evaluate((link) => link.getClientRects().length)
    expect(lines, `${width}px`).toBe(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}px`).toBeLessThanOrEqual(0)
  }
  await letter.getByRole('button', { name: 'Send message' }).click()
  await expect(letter.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused()
})

test('the menu marks the section being read', async ({ page }) => {
  await page.goto('/')
  await page.locator('#skills').scrollIntoViewIfNeeded()
  await page.evaluate(() => document.getElementById('skills')!.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await expect(page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Skills' })).toHaveAttribute('aria-current', 'location')
})

test('career plan topics are shown as goals and never listed as skills', async ({ page }) => {
  await page.goto('/now/')
  await expect(page.locator('#career-plan')).toContainText('Where I am heading')
  await expect(page.locator('#career-plan li')).toHaveCount(3)
  await page.goto('/')
  await expect(page.locator('#career-plan')).toHaveCount(0)
  const claimed = await page.locator('#skills li strong').allTextContents()
  const planned = portfolioConfig.extras.learning.stages.flatMap((stage) => stage.topics)
  expect(claimed.length).toBeGreaterThan(10)
  expect(claimed.filter((skill) => planned.includes(skill))).toEqual([])
})

test('sections, portrait and resume resolve', async ({ page, request }) => {
  await page.goto('/')
  for (const id of ['home', 'projects', 'about', 'skills', 'research', 'contact']) await expect(page.locator(`section#${id}`)).toHaveCount(1)
  for (const asset of ['/Gokul_S_Resume.pdf', '/profile-portrait.png', ...portfolioConfig.projects.flatMap((project) => project.images)]) {
    expect((await request.get(asset)).ok(), `${asset} should load`).toBeTruthy()
  }
})

test('research page shows its results and limits', async ({ page }) => {
  await page.goto('/projects/forex-prediction/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Advancing Forex Prediction')
  await expect(page.getByRole('table')).toContainText('TFT')
})

test('mobile menu opens, navigates and does not overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('dialog', { name: 'Mobile navigation' }).getByRole('link', { name: 'Skills' }).click()
  await expect(page).toHaveURL(/#skills$/)
  await expect(page.getByRole('dialog', { name: 'Mobile navigation' })).toHaveCount(0)
})

test('each current project has a readable case study and source link', async ({ page, request }) => {
  await page.goto('/projects/velo')
  await expect(page.getByRole('heading', { level: 1, name: 'Velo' })).toBeVisible()
  await expect(page.getByText(/build the server and the Android app/i)).toBeVisible()
  const facts = page.getByRole('complementary', { name: 'Project facts' })
  await expect(facts.getByText('Prototype', { exact: true })).toBeVisible()
  await expect(facts.getByText('Public on GitHub')).toBeVisible()
  await expect(page.getByText(/I checked this page|Last checked/i)).toHaveCount(0)
  await expect(page.getByRole('link', { name: /View repository/i })).toHaveAttribute('href', 'https://github.com/gokulsenthilkumar3/Velo')
  const data = await (await request.get('/api/portfolio')).json()
  expect(data.projects.filter((project: { id: string }) => project.id !== 'forex-prediction')).toHaveLength(13)
  const unauthorized = await request.post('/api/admin/save', { data })
  expect(unauthorized.status()).toBe(401)
})

test('all gallery projects have rendered case studies with a public repository link or a private note', async ({ request }) => {
  const data = await (await request.get('/api/portfolio')).json()
  const projects = data.projects.filter((project: { kind?: string }) => project.kind !== 'research')
  expect(projects).toHaveLength(13)
  for (const project of projects) {
    const response = await request.get(`/projects/${project.id}`)
    expect(response.ok(), `${project.id} case study should load`).toBeTruthy()
    const html = await response.text()
    expect(html).toContain(project.title)
    expect(html).toContain(project.links.github || 'Private code')
    if (project.images.length) expect(html).toContain(project.mediaCaption)
  }
})

test('every linked GitHub repository is public', async ({ playwright }) => {
  // Anonymous on purpose: private repositories open for the owner but are a 404 for visitors.
  const visitor = await playwright.request.newContext()
  const links = portfolioConfig.projects.map((project) => (project.links as { github?: string }).github).filter((link): link is string => Boolean(link))
  expect(links.length).toBeGreaterThan(0)
  for (const link of links) {
    const response = await visitor.get(link)
    expect(response.status(), `${link} is private or missing`).not.toBe(404)
  }
  await visitor.dispose()
})

test('Writing stays out of navigation until an article is published', async ({ page, request }) => {
  const { blog } = await (await request.get('/api/portfolio')).json()
  await page.goto('/')
  await expect(page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Writing' })).toHaveCount(blog.length ? 1 : 0)
  await expect(page.getByRole('navigation', { name: 'Explore portfolio' }).getByRole('link', { name: 'Blog' })).toHaveCount(blog.length ? 1 : 0)
})

test('certification dates say when a credential has expired', () => {
  const cert = { id: 'x', name: 'X', issuer: 'Y', issued: 'Oct 2025', expires: 'Oct 2026' }
  expect(formatCertificationDates(cert, new Date('2026-10-31T12:00:00Z'))).toBe('Oct 2025 · Valid until Oct 2026')
  expect(formatCertificationDates(cert, new Date('2026-11-01T00:00:00Z'))).toBe('Issued Oct 2025')
  expect(formatCertificationDates({ id: 'x', name: 'X', issuer: 'Y' })).toBe('')
})

test('admin can edit the hero copy in the live preview', async ({ page, baseURL }) => {
  // Signed-in browsers carry this non-secret hint; visitors skip the admin probe.
  await page.context().addCookies([{ name: 'portfolio_admin_hint', value: '1', url: baseURL! }])
  await page.route('**/api/admin/portfolio**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ personal: portfolioConfig.personal }),
  }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Edit Hero section' }).click()
  await page.getByLabel(/Hero headline/).fill('I build reliable <em>systems.</em>')
  await page.getByRole('button', { name: 'Save Changes' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('I build reliable systems.')
})

test('every project in the list has a picture that loads', async ({ page }) => {
  await page.goto('/projects/')
  const shots = page.locator('.ed-timeline__shot img')
  await expect(shots).toHaveCount(13)
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded()
    await expect.poll(() => shot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  }
})

test('a project page shows its extra screens with captions', async ({ page }) => {
  await page.goto('/projects/agroos/')
  await expect(page.locator('.case-study__media .shot-open img')).toBeVisible()
  await expect(page.locator('.case-study__more figcaption')).toHaveText('Following each crop batch from planting to harvest.')
})
