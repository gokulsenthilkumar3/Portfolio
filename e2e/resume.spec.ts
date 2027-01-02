import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { portfolioConfig } from '../src/config/portfolio.config'
import { resumeConfig } from '../src/config/resume.config'
import { readPdf } from '../scripts/read-pdf.mjs'

const flat = (value: string) => value.replace(/\s+/g, '')

test('nothing claims K6 or load testing as experience', () => {
  const { extras, experiences, skills, about } = portfolioConfig
  expect(JSON.stringify([resumeConfig, extras.uses, experiences, skills, about])).not.toMatch(/\bk6\b|load test|performance test/i)
})

test('the published PDF is current and a resume scanner can read it', async () => {
  const { pages, text } = await readPdf(await readFile('public/Gokul_S_Resume.pdf'))
  expect(pages).toBe(1)
  const expected = [
    portfolioConfig.personal.email, resumeConfig.phone, resumeConfig.summary, resumeConfig.research.text,
    ...resumeConfig.skills.map(({ group, items }) => `${group}: ${items.join(', ')}`),
    ...resumeConfig.projects.flatMap((project) => [project.name, ...project.points]),
    ...portfolioConfig.experiences.flatMap((job) => [`${job.role}, ${job.company}`, ...job.achievements]),
  ]
  expect(expected.filter((line) => !flat(text).includes(flat(line))), 'run `npm run resume` to rebuild the PDF').toEqual([])
  expect(resumeConfig.projects.length).toBeLessThanOrEqual(4)
  expect(flat(text)).toContain(flat('Tamil (native), English (professional), Spanish (beginner), German (beginner), Japanese (beginner)'))
  const order = ['Summary', 'Work Experience', 'Projects', 'Skills', 'Research', 'Education', 'Certifications']
  const positions = order.map((heading) => text.search(new RegExp(`^${heading}\\s*$`, 'm')))
  expect(positions).not.toContain(-1)
  expect([...positions].sort((a, b) => a - b)).toEqual(positions)
})

test('printing gives the same one-page resume', async ({ page }) => {
  await page.goto('/resume/')
  const printed = await readPdf(await page.pdf({ preferCSSPageSize: true }))
  const published = await readPdf(await readFile('public/Gokul_S_Resume.pdf'))
  expect(printed.pages).toBe(1)
  expect(flat(printed.text)).toBe(flat(published.text))
})

for (const [name, width] of [['desktop', 1280], ['phone', 390]] as const) {
  test(`Download PDF saves the real resume file on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await page.locator('.ed-hero').getByRole('link', { name: 'Resume' }).click()
    const waiting = page.waitForEvent('download')
    await page.getByRole('link', { name: 'Download PDF' }).click()
    const download = await waiting
    expect(download.suggestedFilename()).toBe('Gokul_S_Resume.pdf')
    expect((await readFile(await download.path())).equals(await readFile('public/Gokul_S_Resume.pdf'))).toBe(true)
    await expect(page).toHaveURL(/\/resume\/$/)
    // The page change effect once covered the whole screen here and never went away.
    await page.waitForTimeout(1000)
    await expect(page.locator('.page-transition-orb')).toBeHidden()
    await page.getByRole('link', { name: 'Download PDF' }).click({ trial: true })
  })
}

test('the resume file is sent as a download, and guessed addresses lead to it', async ({ request }) => {
  for (const path of ['/Gokul_S_Resume.pdf', '/resume.pdf']) {
    const response = await request.get(path)
    expect(response.ok(), path).toBe(true)
    expect(response.headers()).toMatchObject({ 'content-type': 'application/pdf', 'content-disposition': 'attachment' })
  }
  expect((await request.get('/cv/')).url()).toMatch(/\/resume\/$/)
})

test('links in the PDF look like links and open the right places', async ({ page }) => {
  const pdf = (await readFile('public/Gokul_S_Resume.pdf')).toString('latin1')
  const { email, linkedin, github } = portfolioConfig.personal
  for (const url of [`mailto:${email}`, linkedin, github, portfolioConfig.seo.siteUrl]) expect(pdf).toContain(`/URI (${url}`)
  await page.goto('/resume/')
  await page.emulateMedia({ media: 'print' })
  const looks = await page.locator('#resume a').evaluateAll((links) => links.map((link) => { const { color, textDecorationLine } = getComputedStyle(link); return `${color} ${textDecorationLine}` }))
  expect(new Set(looks)).toEqual(new Set(['rgb(26, 79, 160) underline']))
})
