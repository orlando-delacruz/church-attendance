// The PDF reports. This file and its library load only when someone exports.
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatDate, sessionTotals } from './format'

const GOLD = [249, 168, 37]
const DARK = [0, 75, 60]

const report = (title, lines) => {
    const doc = new jsPDF()
    doc.setFillColor(...DARK)
    doc.rect(0, 0, 210, 32, 'F')
    doc.setTextColor(...GOLD)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text(title, 14, 13)
    doc.setTextColor(225, 240, 234)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    lines.forEach((line, i) => doc.text(line, 14, 22 + i * 5))
    return doc
}

const heading = (doc, text, y) => {
    doc.setTextColor(50, 50, 50)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text(text, 14, y)
}

const table = (doc, options) => {
    autoTable(doc, {
        theme: 'striped',
        headStyles: { fillColor: DARK, textColor: 255, fontStyle: 'bold' },
        bodyStyles: { fontSize: 10 },
        margin: { left: 14, right: 14 },
        ...options,
    })
    return doc.lastAutoTable.finalY
}

const summary = (doc, label, totals) => {
    heading(doc, label, 42)
    return table(doc, {
        startY: 46,
        theme: 'grid',
        headStyles: { fillColor: GOLD, textColor: 20, fontStyle: 'bold' },
        head: [['Group', 'Present']],
        body: [['Youth', totals.youth], ['Adult', totals.adult], ['Children', totals.children], ['Total', totals.total]],
    })
}

const save = (doc, name) => {
    const pages = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pages; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(150)
        doc.text(`Page ${i} of ${pages}`, 105, doc.internal.pageSize.height - 8, { align: 'center' })
    }
    doc.save(name)
}

const generated = () => `Generated: ${new Date().toLocaleString('en-US')}`

// sessions: newest first, already limited to the chosen dates.
export function exportHistory(sessions, from, to) {
    const period = from || to ? `${from ? formatDate(from) : 'Start'} to ${to ? formatDate(to) : 'today'}` : 'All dates'
    const doc = report('Attendance History Report', [`Period: ${period}`, generated()])
    const rows = sessions.map((s) => ({ date: s.date, ...sessionTotals(s) }))
    const sum = (key) => rows.reduce((total, row) => total + row[key], 0)
    const y = summary(doc, 'Overall summary', {
        total: sum('total'), youth: sum('youth'), adult: sum('adult'), children: sum('children'),
    })
    heading(doc, 'Each date', y + 12)
    table(doc, {
        startY: y + 16,
        head: [['Date', 'Youth', 'Adult', 'Children', 'Total']],
        body: rows.map((r) => [formatDate(r.date), r.youth, r.adult, r.children, r.total]),
    })
    save(doc, from && to ? `attendance-${from}-to-${to}.pdf` : 'attendance-all.pdf')
}

// families: [{ name, people: [{ name, category }] }]
export function exportDate(date, totals, families) {
    const doc = report('Attendance Report', [`Date: ${formatDate(date)}`, generated()])
    let y = summary(doc, 'Summary', totals)
    heading(doc, 'Who was present', y + 12)
    y += 10
    for (const family of families) {
        y = table(doc, {
            startY: y + 6,
            head: [[{ content: `Family: ${family.name}`, colSpan: 2 }]],
            body: family.people.map((p) => [p.name, p.category]),
            columnStyles: { 1: { cellWidth: 40 } },
        })
    }
    save(doc, `attendance-${date}.pdf`)
}
