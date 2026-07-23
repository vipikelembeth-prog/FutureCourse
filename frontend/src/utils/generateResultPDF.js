import { jsPDF } from 'jspdf'

const BRAND_BLUE = [30, 58, 95] // #1e3a5f
const ACCENT_BLUE = [30, 64, 175] // #1e40af
const LIGHT_BLUE = [219, 234, 254] // #dbeafe
const GRAY = [100, 116, 139] // #64748b
const LIGHT_GRAY = [241, 245, 249] // #f1f5f9
const WHITE = [255, 255, 255]
const PAGE_W = 210
const MARGIN = 18
const CONTENT_W = PAGE_W - MARGIN * 2

function rs(text) {
  return text ? text.replace(/₹/g, 'Rs.') : ''
}

function drawProgressBar(doc, x, y, width, percent, color) {
  doc.setFillColor(...LIGHT_GRAY)
  doc.roundedRect(x, y, width, 4, 2, 2, 'F')
  const filled = (percent / 100) * width
  doc.setFillColor(...color)
  doc.roundedRect(x, y, Math.max(filled, 2), 4, 2, 2, 'F')
}

function sectionHeader(doc, y, label) {
  doc.setFillColor(...LIGHT_BLUE)
  doc.rect(MARGIN, y, CONTENT_W, 7, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...ACCENT_BLUE)
  doc.text(label.toUpperCase(), MARGIN + 3, y + 5)
  return y + 12
}

export function generateResultPDF(studentName, results, counselorRecs) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = 0

  // ── Header band ────────────────────────────────────────────────
  doc.setFillColor(...BRAND_BLUE)
  doc.rect(0, 0, PAGE_W, 30, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(...WHITE)
  doc.text('Edu-Carrier', MARGIN, 13)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(180, 210, 255)
  doc.text('Career Guidance Platform', MARGIN, 19)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(...WHITE)
  doc.text('Career Assessment Report', PAGE_W - MARGIN, 13, { align: 'right' })

  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(180, 210, 255)
  doc.text(`Generated: ${today}`, PAGE_W - MARGIN, 19, { align: 'right' })

  y = 38

  // ── Student info ───────────────────────────────────────────────
  doc.setFillColor(...LIGHT_GRAY)
  doc.rect(MARGIN, y, CONTENT_W, 14, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...BRAND_BLUE)
  doc.text(studentName, MARGIN + 4, y + 6)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...GRAY)
  doc.text('Career Assessment Participant', MARGIN + 4, y + 11)

  if (results.length > 0) {
    const quizDate = new Date(results[0].takenAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    doc.text(`Latest Quiz: ${quizDate}`, PAGE_W - MARGIN - 4, y + 6, { align: 'right' })
    doc.text(`Total Attempts: ${results.length}`, PAGE_W - MARGIN - 4, y + 11, { align: 'right' })
  }

  y += 20

  // ── Interest Profile ───────────────────────────────────────────
  const latest = results[0]
  if (latest?.categoryScores?.length > 0) {
    y = sectionHeader(doc, y, 'Interest Profile')

    const categoryColors = {
      Math: [59, 130, 246],
      Biology: [16, 185, 129],
      Arts: [245, 158, 11],
      Language: [139, 92, 246],
      Business: [6, 182, 212],
    }

    latest.categoryScores.forEach((s, i) => {
      const rowY = y + i * 10
      const color = categoryColors[s.category] || ACCENT_BLUE

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...GRAY)
      doc.text(s.category, MARGIN, rowY + 3)

      const barX = MARGIN + 28
      const barW = CONTENT_W - 44
      drawProgressBar(doc, barX, rowY, barW, s.matchPercent, color)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(...color)
      doc.text(`${s.matchPercent}%`, PAGE_W - MARGIN, rowY + 3, { align: 'right' })
    })

    y += latest.categoryScores.length * 10 + 8
  }

  // ── Top Recommendations ────────────────────────────────────────
  if (latest?.recommendations?.length > 0) {
    y = sectionHeader(doc, y, 'Top Course Recommendations')

    const medals = ['#1  ', '#2  ', '#3  ']
    const medalColors = [
      [202, 138, 4],
      [148, 163, 184],
      [180, 83, 9],
    ]

    latest.recommendations.forEach((rec, i) => {
      if (y > 250) {
        doc.addPage()
        y = 20
      }

      const boxY = y
      doc.setFillColor(...LIGHT_GRAY)
      doc.roundedRect(MARGIN, boxY, CONTENT_W, 22, 2, 2, 'F')

      // Medal badge
      doc.setFillColor(...medalColors[i])
      doc.roundedRect(MARGIN, boxY, 10, 22, 2, 2, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(...WHITE)
      doc.text(`${i + 1}`, MARGIN + 5, boxY + 13, { align: 'center' })

      // Course name
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(...ACCENT_BLUE)
      doc.text(rec.courseName, MARGIN + 14, boxY + 7)

      // Salary
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(...GRAY)
      doc.text(`Salary: ${rs(rec.salaryRange) || 'N/A'}`, MARGIN + 14, boxY + 14)

      // Match % badge
      doc.setFillColor(...ACCENT_BLUE)
      doc.roundedRect(PAGE_W - MARGIN - 24, boxY + 5, 22, 10, 3, 3, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(...WHITE)
      doc.text(`${rec.matchPercent}%`, PAGE_W - MARGIN - 13, boxY + 12, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7)
      doc.setTextColor(100, 140, 200)
      doc.text('match', PAGE_W - MARGIN - 13, boxY + 18, { align: 'center' })

      y += 26
    })

    y += 4
  }

  // ── Counselor Advice ───────────────────────────────────────────
  if (counselorRecs.length > 0) {
    if (y > 230) {
      doc.addPage()
      y = 20
    }
    y = sectionHeader(doc, y, 'Counselor Advice')

    counselorRecs.forEach((rec) => {
      if (y > 260) {
        doc.addPage()
        y = 20
      }

      doc.setFillColor(240, 253, 254)
      const textLines = doc.splitTextToSize(rec.recommendation, CONTENT_W - 10)
      const boxH = 10 + textLines.length * 5
      doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 2, 2, 'F')
      doc.setFillColor(6, 182, 212)
      doc.rect(MARGIN, y, 2, boxH, 'F')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(6, 100, 120)
      const recDate = new Date(rec.createdAt).toLocaleDateString('en-IN')
      doc.text(`${rec.counselorName}  ·  ${recDate}`, MARGIN + 6, y + 6)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8.5)
      doc.setTextColor(51, 65, 85)
      doc.text(textLines, MARGIN + 6, y + 12)

      y += boxH + 6
    })
  }

  // ── All attempts summary (if more than 1) ─────────────────────
  if (results.length > 1) {
    if (y > 240) {
      doc.addPage()
      y = 20
    }
    y = sectionHeader(doc, y, 'Quiz History')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(...GRAY)
    doc.text('Attempt', MARGIN + 2, y)
    doc.text('Date', MARGIN + 30, y)
    doc.text('Top Recommendation', MARGIN + 70, y)
    doc.text('Match', PAGE_W - MARGIN - 2, y, { align: 'right' })
    doc.setDrawColor(...LIGHT_GRAY)
    doc.line(MARGIN, y + 2, PAGE_W - MARGIN, y + 2)
    y += 6

    results.forEach((r, idx) => {
      if (y > 270) {
        doc.addPage()
        y = 20
      }
      const attempt = results.length - idx
      const date = new Date(r.takenAt).toLocaleDateString('en-IN')
      const top = r.recommendations?.[0]

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(51, 65, 85)
      doc.text(`#${attempt}`, MARGIN + 2, y)
      doc.text(date, MARGIN + 30, y)
      doc.text(top?.courseName || '-', MARGIN + 70, y)
      doc.setTextColor(...ACCENT_BLUE)
      doc.text(top ? `${top.matchPercent}%` : '-', PAGE_W - MARGIN - 2, y, { align: 'right' })

      doc.setDrawColor(...LIGHT_GRAY)
      doc.line(MARGIN, y + 2, PAGE_W - MARGIN, y + 2)
      y += 7
    })
  }

  // ── Footer ─────────────────────────────────────────────────────
  const pageCount = doc.getNumberOfPages()
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p)
    doc.setFillColor(...LIGHT_GRAY)
    doc.rect(0, 285, PAGE_W, 12, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(...GRAY)
    doc.text('Generated by Edu-Carrier — Career Guidance Platform', MARGIN, 291)
    doc.text(`Page ${p} of ${pageCount}`, PAGE_W - MARGIN, 291, { align: 'right' })
  }

  const safeName = studentName.replace(/[^a-z0-9]/gi, '_')
  doc.save(`${safeName}_Career_Assessment.pdf`)
}
