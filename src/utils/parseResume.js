import * as pdfjsLib from 'pdfjs-dist'
import mammoth from 'mammoth'

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

export async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  let text = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const strs = content.items.map(i => i.str).join(' ')
    text += '\n' + strs
  }
  return text
}

export async function extractTextFromDocx(file) {
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}

export function parseCandidateFields(text) {
  // simple regex-based extraction
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  const phoneMatch = text.match(/(\+?\d[\d\s-]{6,}\d)/)
  // naive name extraction: first line with words starting with capital letter and length>3
  let name = null
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  if (lines.length) {
    for (let l of lines.slice(0,6)) {
      if (/[A-Z][a-z]+\s+[A-Z][a-z]+/.test(l)) {
        name = l.split(/\s+/).slice(0,3).join(' ')
        break
      }
    }
  }
  return {
    name: name || '',
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0].replace(/\s+/g, '') : ''
  }
}
