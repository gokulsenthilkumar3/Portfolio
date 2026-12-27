// Makes every icon size from public/icon.svg, and the share image (public/og.png) from the live text.
// Needs a running site: BRAND_URL=http://localhost:3000 npm run brand
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const base = process.env.BRAND_URL || 'http://localhost:3000'
const svg = await readFile('public/icon.svg')
const png = (size) => sharp(svg, { density: Math.max(72, Math.ceil(size * 4.5)) }).resize(size, size).png().toBuffer()

for (const [file, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]]) await writeFile(`public/${file}.png`, await png(size))

// favicon.ico: a small directory followed by the PNG files.
const sizes = [16, 32, 48]
const images = await Promise.all(sizes.map(png))
const head = Buffer.alloc(6 + 16 * sizes.length)
head.writeUInt16LE(1, 2)
head.writeUInt16LE(sizes.length, 4)
let offset = head.length
images.forEach((image, index) => {
  const at = 6 + 16 * index
  head[at] = head[at + 1] = sizes[index]
  head.writeUInt16LE(1, at + 4)
  head.writeUInt16LE(32, at + 6)
  head.writeUInt32LE(image.length, at + 8)
  head.writeUInt32LE(offset, at + 12)
  offset += image.length
})
await writeFile('public/favicon.ico', Buffer.concat([head, ...images]))

const { personal } = await (await fetch(`${base}/api/portfolio/`)).json()
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  // An empty page on the same address, so fonts and images load normally.
  await page.route('**/brand-canvas', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>brand</title>' }))
  await page.goto(`${base}/brand-canvas`)
  await page.setContent(`<base href="${base}/"><style>
    @font-face { font-family: Satoshi; src: url(/fonts/satoshi-400.woff2) }
    * { box-sizing: border-box; margin: 0 }
    body { width: 1200px; height: 630px; display: grid; grid-template-columns: 1fr 430px; background: #f5f2eb; color: #191816; font-family: Satoshi, sans-serif }
    main { display: flex; flex-direction: column; justify-content: space-between; padding: 64px 40px 60px 64px }
    header { display: flex; align-items: center; gap: 20px; font: 32px Georgia, serif }
    header img { width: 64px }
    h1 { font: 400 82px/1.06 Georgia, serif; letter-spacing: -0.03em }
    em { display: block; color: #b0421f }
    p { font-size: 27px; color: #44403c }
    figure { background: #e6e2d8 } figure img { width: 100%; height: 630px; object-fit: cover; object-position: center top; filter: grayscale(1) contrast(1.06); mix-blend-mode: multiply }
  </style><main><header><img src="/icon.svg">${personal.name}</header><h1>${personal.heroHeading}</h1><p>${personal.title}</p></main><figure><img src="${personal.avatar}"></figure>`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await writeFile('public/og.png', await sharp(await page.screenshot()).png({ palette: true, quality: 90 }).toBuffer())
} finally { await browser.close() }
console.log('Icons and share image are ready in public/.')
