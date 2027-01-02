// Prints /resume/ to public/Gokul_S_Resume.pdf, then reads the PDF back to check it.
// Uses RESUME_URL if set, otherwise starts the dev server for the run.
// With --future it writes a private draft to resume-draft/ instead: the same resume plus
// the career plan from /now/, with everything that is not done yet marked as planned.
import { spawn, spawnSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { readPdf } from './read-pdf.mjs'

const future = process.argv.includes('--future')
const output = future ? 'resume-draft/Gokul_S_Resume_Future.pdf' : 'public/Gokul_S_Resume.pdf'
const port = 3199
const base = process.env.RESUME_URL || `http://localhost:${port}`
const server = process.env.RESUME_URL ? null
  : spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', String(port)], { stdio: 'ignore', detached: process.platform !== 'win32' })

function stopServer() {
  if (!server?.pid) return
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
  else try { process.kill(-server.pid) } catch { /* already stopped */ }
}

async function addCareerPlan(page) {
  const plan = await page.context().browser().newPage()
  await plan.goto(`${base}/now/`)
  const stages = await plan.locator('#career-plan li').evaluateAll((items) => items.map((item) => item.innerText.split('\n').map((line) => line.trim()).filter(Boolean)))
  await plan.close()
  if (!stages.length) throw new Error('The career plan was not found on /now/')
  await page.evaluate((list) => {
    const make = (tag, text, name) => Object.assign(document.createElement(tag), { textContent: text, className: name || '' })
    const section = document.createElement('section')
    section.style.breakBefore = 'page'
    section.append(make('h2', 'Learning Plan'), make('p', 'Draft for later. Move a line to Skills or Projects only when it is finished.'))
    for (const [period, title, topics, goal] of list) {
      const entry = make('div', '', 'resume-entry')
      const row = make('div', '', 'resume-row')
      row.append(make('h3', title), ' ', make('p', `${period} | Planned`, 'resume-when'))
      const points = document.createElement('ul')
      for (const topic of topics.replace(/\.$/, '').split(', ')) points.append(make('li', topic))
      points.append(make('li', `Project: ${goal.replace(/^Goal:\s*/, '')}`))
      entry.append(row, points)
      section.append(entry)
    }
    document.querySelector('#resume').append(section)
    document.title += ' (future draft)'
  }, stages)
}

async function waitForPage(url) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server && server.exitCode !== null) throw new Error('The dev server stopped. Is another one already running? Set RESUME_URL to use it.')
    try { if ((await fetch(url)).ok) return } catch { /* not ready yet */ }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  throw new Error(`${url} did not respond`)
}

try {
  const url = `${base}/resume/`
  await waitForPage(url)
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.goto(url)
    await page.evaluate(() => { document.title = document.querySelector('#resume h1').textContent + ' - Resume' })
    if (future) await addCareerPlan(page)
    const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true })
    const { pages, text } = await readPdf(pdf)
    const words = (value) => value.replace(/\s+/g, '')
    const lines = await page.locator('#resume section :is(h2, h3, p, li)').allTextContents()
    const missing = lines.filter((line) => !words(text).includes(words(line)))
    if (missing.length) throw new Error('Text missing from the PDF:\n' + missing.join('\n'))
    if (pages !== (future ? 2 : 1)) throw new Error(`The resume is ${pages} pages. It should be ${future ? 2 : 1}.`)
    if (future) await mkdir('resume-draft', { recursive: true })
    await writeFile(output, pdf)
    console.log(`${output}: ${pages} page${pages > 1 ? 's' : ''}, all ${lines.length} lines readable`)
  } finally { await browser.close() }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally { stopServer() }
