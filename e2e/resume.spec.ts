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
  const order = ['Summary', 'Skills', 'Work Experience', 'Projects', 'Research', 'Education', 'Certifications']
  const positions = order.map((heading) => text.search(new RegExp(`^${heading}\\s*$`, 'm')))
  expect(positions).not.toContain(-1)
  expect([...positions].sort((a, b) => a - b)).toEqual(positions)
})

for (const design of ['editorial', 'cinematic', 'grid']) {
  test(`${design}: printing gives the same one-page resume`, async ({ page }) => {
    await page.goto(`/?design=${design}`)
    await expect(page.locator('html')).toHaveAttribute('data-design', design)
    await page.goto('/resume/')
    await expect(page.locator('html')).toHaveAttribute('data-design', design)
    const printed = await readPdf(await page.pdf({ preferCSSPageSize: true }))
    const published = await readPdf(await readFile('public/Gokul_S_Resume.pdf'))
    expect(printed.pages).toBe(1)
    expect(flat(printed.text)).toBe(flat(published.text))
  })
}
