// Prints /resume/ to public/Gokul_S_Resume.pdf, then reads the PDF back to check it.
// Uses RESUME_URL if set, otherwise starts the dev server for the run.
import { spawn, spawnSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { readPdf } from './read-pdf.mjs'

const output = 'public/Gokul_S_Resume.pdf'
const port = 3199
const base = process.env.RESUME_URL || `http://localhost:${port}`
const server = process.env.RESUME_URL ? null
  : spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', String(port)], { stdio: 'ignore', detached: process.platform !== 'win32' })

function stopServer() {
  if (!server?.pid) return
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
  else try { process.kill(-server.pid) } catch { /* already stopped */ }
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
    const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true })
    const { pages, text } = await readPdf(pdf)
    const words = (value) => value.replace(/\s+/g, '')
    const lines = await page.locator('#resume section :is(h2, h3, p, li)').allTextContents()
    const missing = lines.filter((line) => !words(text).includes(words(line)))
    if (missing.length) throw new Error('Text missing from the PDF:\n' + missing.join('\n'))
    if (pages !== 1) throw new Error(`The resume is ${pages} pages. Shorten it to one.`)
    await writeFile(output, pdf)
    console.log(`${output}: 1 page, all ${lines.length} lines readable`)
  } finally { await browser.close() }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally { stopServer() }
