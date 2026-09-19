import { discountLabels, type ProductCalculation } from './calculations'

type OrderPdfInput = {
  date: Date
  items: ProductCalculation[]
  subtotal: number
  discount: number
  netTotal: number
}

const PAGE_WIDTH = 595.28
const PAGE_HEIGHT = 841.89
const MARGIN = 46
const NAVY = [0.075, 0.098, 0.129] as const
const ORANGE = [1, 0.6, 0] as const
const RED = [0.63, 0.145, 0.133] as const
const MUTED = [0.32, 0.376, 0.427] as const
const LINE = [0.86, 0.88, 0.9] as const
const SOFT = [0.965, 0.973, 0.98] as const

const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const longDate = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })

type Color = readonly [number, number, number]

const money = (value: number) => currency.format(value)
export const formatOrderDate = (date: Date) => longDate.format(date)
const formatLocalFileDate = (date: Date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-')

const pdfNumber = (value: number) => Number(value.toFixed(2)).toString()
const color = (value: Color) => value.map(pdfNumber).join(' ')

const cp1252: Record<string, number> = {
  '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87,
  'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91,
  '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98,
  '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f,
}

const toWinAnsi = (value: string) => Array.from(value.normalize('NFC')).map((character) => {
  const code = character.charCodeAt(0)
  if (code <= 0xff) return code
  return cp1252[character] ?? 0x3f
})

const hexText = (value: string) => `<${toWinAnsi(value).map((byte) => byte.toString(16).padStart(2, '0')).join('')}>`

const textWidth = (value: string, size: number, bold = false) => {
  const units = Array.from(value).reduce((total, character) => {
    if (character === ' ') return total + 0.28
    if ('ilI.,:;!|'.includes(character)) return total + 0.25
    if ('mwMW@%'.includes(character)) return total + 0.82
    if (/[A-ZÁÉÍÓÚÑ0-9]/.test(character)) return total + 0.61
    return total + 0.5
  }, 0)
  return units * size * (bold ? 1.035 : 1)
}

const wrapText = (value: string, maxWidth: number, size: number, bold = false) => {
  const words = value.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ['']
  const lines: string[] = []
  let current = words[0]

  for (const word of words.slice(1)) {
    const candidate = `${current} ${word}`
    if (textWidth(candidate, size, bold) <= maxWidth) current = candidate
    else {
      lines.push(current)
      current = word
    }
  }
  lines.push(current)
  return lines
}

class PdfPage {
  private commands: string[] = []

  rect(x: number, top: number, width: number, height: number, fill: Color, stroke?: Color) {
    const y = PAGE_HEIGHT - top - height
    this.commands.push(`${color(fill)} rg`)
    if (stroke) this.commands.push(`${color(stroke)} RG 0.7 w`)
    this.commands.push(`${pdfNumber(x)} ${pdfNumber(y)} ${pdfNumber(width)} ${pdfNumber(height)} re ${stroke ? 'B' : 'f'}`)
  }

  line(x1: number, top1: number, x2: number, top2: number, stroke: Color = LINE, width = 0.7) {
    this.commands.push(`${color(stroke)} RG ${pdfNumber(width)} w ${pdfNumber(x1)} ${pdfNumber(PAGE_HEIGHT - top1)} m ${pdfNumber(x2)} ${pdfNumber(PAGE_HEIGHT - top2)} l S`)
  }

  text(value: string, x: number, baselineTop: number, size = 10, options: { bold?: boolean; fill?: Color; align?: 'left' | 'right' } = {}) {
    const bold = options.bold ?? false
    const fill = options.fill ?? NAVY
    const drawX = options.align === 'right' ? x - textWidth(value, size, bold) : x
    this.commands.push(`BT /${bold ? 'F2' : 'F1'} ${pdfNumber(size)} Tf ${color(fill)} rg 1 0 0 1 ${pdfNumber(drawX)} ${pdfNumber(PAGE_HEIGHT - baselineTop)} Tm ${hexText(value)} Tj ET`)
  }

  content() {
    return this.commands.join('\n')
  }
}

class OrderPdfDocument {
  pages: PdfPage[] = []
  page = this.addPage()
  y = 122

  addPage() {
    const page = new PdfPage()
    this.pages.push(page)
    this.drawPageHeader(page)
    this.page = page
    this.y = 122
    return page
  }

  ensureSpace(height: number) {
    if (this.y + height > PAGE_HEIGHT - 54) this.addPage()
  }

  private drawPageHeader(page: PdfPage) {
    page.rect(0, 0, PAGE_WIDTH, 92, NAVY)
    page.rect(0, 0, PAGE_WIDTH, 7, ORANGE)
    page.text('REPORTE DEL PEDIDO', MARGIN, 40, 9, { bold: true, fill: ORANGE })
    page.text('Calculadora de costos Amazon', MARGIN, 65, 20, { bold: true, fill: [1, 1, 1] })
  }

  drawFooter(dateLabel: string) {
    this.pages.forEach((page, index) => {
      page.line(MARGIN, PAGE_HEIGHT - 38, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 38)
      page.text(`Pedido del ${dateLabel}`, MARGIN, PAGE_HEIGHT - 22, 8, { fill: MUTED })
      page.text(`Página ${index + 1} de ${this.pages.length}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 22, 8, { fill: MUTED, align: 'right' })
    })
  }
}

const drawSectionTitle = (document: OrderPdfDocument, number: string, title: string) => {
  document.ensureSpace(45)
  document.page.rect(MARGIN, document.y, 28, 28, ORANGE)
  document.page.text(number, MARGIN + 10, document.y + 19, 11, { bold: true })
  document.page.text(title, MARGIN + 39, document.y + 20, 15, { bold: true })
  document.y += 44
}

const drawCompactTable = (document: OrderPdfDocument, items: ProductCalculation[]) => {
  document.ensureSpace(34)
  document.page.rect(MARGIN, document.y, PAGE_WIDTH - MARGIN * 2, 26, NAVY)
  document.page.text('Producto', MARGIN + 10, document.y + 17, 9, { bold: true, fill: [1, 1, 1] })
  document.page.text('Cantidad', PAGE_WIDTH - MARGIN - 145, document.y + 17, 9, { bold: true, fill: [1, 1, 1], align: 'right' })
  document.page.text('Promedio unitario', PAGE_WIDTH - MARGIN - 10, document.y + 17, 9, { bold: true, fill: [1, 1, 1], align: 'right' })
  document.y += 26

  items.forEach((item, index) => {
    const name = item.name.trim() || 'Producto sin nombre'
    const lines = wrapText(name, PAGE_WIDTH - MARGIN * 2 - 220, 10)
    const rowHeight = Math.max(30, lines.length * 13 + 12)
    document.ensureSpace(rowHeight + 28)
    if (index % 2 === 1) document.page.rect(MARGIN, document.y, PAGE_WIDTH - MARGIN * 2, rowHeight, SOFT)
    lines.forEach((line, lineIndex) => document.page.text(line, MARGIN + 10, document.y + 19 + lineIndex * 13, 10))
    document.page.text(String(item.quantity), PAGE_WIDTH - MARGIN - 145, document.y + 19, 10, { bold: true, align: 'right' })
    document.page.text(money(item.netUnit), PAGE_WIDTH - MARGIN - 10, document.y + 19, 10, { bold: true, fill: RED, align: 'right' })
    document.page.line(MARGIN, document.y + rowHeight, PAGE_WIDTH - MARGIN, document.y + rowHeight)
    document.y += rowHeight
  })
}

const drawTotals = (document: OrderPdfDocument, input: OrderPdfInput) => {
  document.ensureSpace(86)
  document.y += 16
  const gap = 10
  const cardWidth = (PAGE_WIDTH - MARGIN * 2 - gap * 2) / 3
  const totals = [
    ['Subtotal original', money(input.subtotal), NAVY],
    ['Descuento total', `-${money(input.discount)}`, RED],
    ['Costo neto total', money(input.netTotal), RED],
  ] as const

  totals.forEach(([label, value, valueColor], index) => {
    const x = MARGIN + index * (cardWidth + gap)
    document.page.rect(x, document.y, cardWidth, 61, index === 2 ? [1, 0.965, 0.91] : SOFT, LINE)
    document.page.text(label, x + 10, document.y + 19, 8, { bold: true, fill: MUTED })
    document.page.text(value, x + 10, document.y + 44, 13, { bold: true, fill: valueColor })
  })
  document.y += 78
}

const drawDetailedItem = (document: OrderPdfDocument, item: ProductCalculation, itemNumber: number) => {
  const activeDiscounts = Object.entries(item.discounts).filter(([, value]) => value > 0)
  const name = item.name.trim() || 'Producto sin nombre'
  const titleLines = wrapText(`${itemNumber}. ${name}`, PAGE_WIDTH - MARGIN * 2 - 150, 11, true)
  const detailHeight = Math.max(1, titleLines.length) * 14 + 38 + activeDiscounts.length * 15 + 46
  document.ensureSpace(detailHeight + 14)
  const top = document.y

  document.page.rect(MARGIN, top, PAGE_WIDTH - MARGIN * 2, detailHeight, [1, 1, 1], LINE)
  document.page.rect(MARGIN, top, 5, detailHeight, ORANGE)
  titleLines.forEach((line, index) => document.page.text(line, MARGIN + 16, top + 22 + index * 14, 11, { bold: true }))
  document.page.text(`${item.quantity} × ${money(item.unitPrice)}`, PAGE_WIDTH - MARGIN - 12, top + 22, 9, { fill: MUTED, align: 'right' })

  let lineY = top + titleLines.length * 14 + 28
  document.page.line(MARGIN + 16, lineY, PAGE_WIDTH - MARGIN - 12, lineY)
  lineY += 18
  document.page.text('Subtotal base', MARGIN + 16, lineY, 9, { fill: MUTED })
  document.page.text(money(item.subtotal), PAGE_WIDTH - MARGIN - 12, lineY, 9, { align: 'right' })

  activeDiscounts.forEach(([key, value]) => {
    lineY += 15
    document.page.text(discountLabels[key as keyof typeof discountLabels], MARGIN + 16, lineY, 9, { fill: RED })
    document.page.text(`-${money(value)}`, PAGE_WIDTH - MARGIN - 12, lineY, 9, { fill: RED, align: 'right' })
  })

  lineY += 17
  document.page.text('Descuento total', MARGIN + 16, lineY, 9, { bold: true, fill: RED })
  document.page.text(`-${money(item.totalDiscount)}`, PAGE_WIDTH - MARGIN - 12, lineY, 9, { bold: true, fill: RED, align: 'right' })
  lineY += 22
  document.page.text(`Promedio unitario: ${money(item.netUnit)}`, MARGIN + 16, lineY, 9, { fill: MUTED })
  document.page.text(`Costo neto: ${money(item.netTotal)}`, PAGE_WIDTH - MARGIN - 12, lineY, 11, { bold: true, fill: RED, align: 'right' })
  document.y += detailHeight + 12
}

const serializePdf = (pages: PdfPage[]) => {
  const objects: string[] = []
  const pageObjectIds: number[] = []
  const contentObjectIds: number[] = []
  let nextId = 5

  pages.forEach(() => {
    pageObjectIds.push(nextId++)
    contentObjectIds.push(nextId++)
  })

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'

  pages.forEach((page, index) => {
    const content = page.content()
    objects[pageObjectIds[index]] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjectIds[index]} 0 R >>`
    objects[contentObjectIds[index]] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
  })

  let output = '%PDF-1.4\n%âãÏÓ\n'
  const offsets = [0]
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = output.length
    output += `${id} 0 obj\n${objects[id]}\nendobj\n`
  }
  const xrefOffset = output.length
  output += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let id = 1; id < objects.length; id += 1) output += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  output += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`

  return new Uint8Array(Array.from(output, (character) => character.charCodeAt(0) & 0xff))
}

export const buildOrderPdf = (input: OrderPdfInput) => {
  const document = new OrderPdfDocument()
  const dateLabel = formatOrderDate(input.date)

  drawSectionTitle(document, '1', 'Resumen compacto')
  document.page.text('Fecha del pedido', MARGIN, document.y + 2, 8, { bold: true, fill: MUTED })
  document.page.text(dateLabel, PAGE_WIDTH - MARGIN, document.y + 2, 10, { bold: true, align: 'right' })
  document.y += 18
  drawCompactTable(document, input.items)
  drawTotals(document, input)

  drawSectionTitle(document, '2', 'Resumen de la orden')
  input.items.forEach((item, index) => drawDetailedItem(document, item, index + 1))
  drawTotals(document, input)
  document.drawFooter(dateLabel)
  return serializePdf(document.pages)
}

export const downloadOrderPdf = (input: OrderPdfInput) => {
  const bytes = buildOrderPdf(input)
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const datePart = formatLocalFileDate(input.date)
  link.href = url
  link.download = `pedido-amazon-${datePart}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
