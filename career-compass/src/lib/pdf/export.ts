import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { MatchedCourse, Tier, UserProfile } from '@/types'

const EMERALD: [number, number, number] = [16, 185, 129]
const CYAN: [number, number, number] = [6, 182, 212]
const SLATE: [number, number, number] = [15, 23, 42]
const MUTED: [number, number, number] = [100, 116, 139]
const LIGHT: [number, number, number] = [241, 245, 249]

const TIER_LABELS: Record<Tier, string> = {
  match: 'Good Fit',
  reach: 'Stretch',
  safety: 'Safe Bet',
}

const TIER_COLORS: Record<Tier, [number, number, number]> = {
  match: EMERALD,
  reach: [245, 158, 11],
  safety: CYAN,
}

const TIER_ORDER: Tier[] = ['match', 'reach', 'safety']

export function exportResultsPdf(profile: UserProfile, courses: MatchedCourse[]): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 40

  // ---- Header band -------------------------------------------------
  doc.setFillColor(...SLATE)
  doc.rect(0, 0, pageWidth, 90, 'F')
  doc.setFillColor(...EMERALD)
  doc.rect(0, 86, pageWidth, 4, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('Nigerian Career Compass', margin, 40)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(203, 213, 225)
  doc.text('Course Match Report', margin, 60)

  const date = new Date().toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  doc.setFontSize(9)
  doc.text(date, pageWidth - margin, 60, { align: 'right' })

  // ---- Profile summary --------------------------------------------
  let y = 115
  doc.setTextColor(...SLATE)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text('Your Profile', margin, y)

  y += 10
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 5, textColor: SLATE, lineColor: LIGHT },
    headStyles: { fillColor: LIGHT, textColor: SLATE, fontStyle: 'bold' },
    head: [['Field', 'Value']],
    body: [
      ['Track', profile.track ? profile.track.charAt(0).toUpperCase() + profile.track.slice(1) : 'Not set'],
      ['State of Origin', profile.stateOfOrigin || 'Not set'],
      ['ELDS State', profile.isELDS ? 'Yes (quota advantage)' : 'No'],
      ['JAMB Score', profile.jambScore ? String(profile.jambScore) : 'Not taken yet'],
      ['Preferred Universities', profile.preferredUniversities.join(', ') || 'None'],
      ['Subjects Entered', String(Object.keys(profile.waecGrades).length)],
    ],
  })

  // ---- Results by tier --------------------------------------------
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 30

  const summary = TIER_ORDER.map(
    (tier) => `${courses.filter((c) => c.tier === tier).length} ${TIER_LABELS[tier]}`
  ).join('  ·  ')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(...SLATE)
  doc.text('Your Matches', margin, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  doc.text(summary, pageWidth - margin, y, { align: 'right' })

  y += 10

  for (const tier of TIER_ORDER) {
    const tierCourses = courses.filter((c) => c.tier === tier)
    if (tierCourses.length === 0) continue

    autoTable(doc, {
      startY: y + 4,
      margin: { left: margin, right: margin },
      theme: 'striped',
      styles: { fontSize: 8.5, cellPadding: 5, textColor: SLATE },
      headStyles: { fillColor: TIER_COLORS[tier], textColor: [255, 255, 255], fontStyle: 'bold' },
      head: [[`${TIER_LABELS[tier].toUpperCase()} (${tierCourses.length})`, 'University', 'Score', 'Cut-off', "O'Level"]],
      body: tierCourses.map((c) => [
        c.name,
        c.university,
        String(c.matchScore),
        String(c.predictedCutoff.merit),
        c.requirementsMet ? 'Met' : 'Check',
      ]),
      columnStyles: {
        0: { cellWidth: 'auto' },
        2: { halign: 'center', cellWidth: 40 },
        3: { halign: 'center', cellWidth: 45 },
        4: { halign: 'center', cellWidth: 45 },
      },
    })
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 22
  }

  if (courses.length === 0) {
    doc.setFontSize(10)
    doc.setTextColor(...MUTED)
    doc.text('No matching courses found for your profile.', margin, y + 14)
  }

  // ---- Footer ------------------------------------------------------
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    const pageHeight = doc.internal.pageSize.getHeight()
    doc.setFontSize(7.5)
    doc.setTextColor(...MUTED)
    doc.text(
      'Predictions only. Official cut-offs are published by each university and JAMB each year.',
      margin,
      pageHeight - 24
    )
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 24, { align: 'right' })
  }

  doc.save('career-compass-results.pdf')
}
