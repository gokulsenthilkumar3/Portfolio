import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

/** @param {Uint8Array} bytes */
export async function readPdf(bytes) {
  const task = getDocument({ data: new Uint8Array(bytes), verbosity: 0 })
  const pdf = await task.promise
  let text = ''
  for (let number = 1; number <= pdf.numPages; number++) {
    const content = await (await pdf.getPage(number)).getTextContent()
    text += content.items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : '')).join('')
  }
  const pages = pdf.numPages
  await task.destroy()
  return { pages, text }
}
