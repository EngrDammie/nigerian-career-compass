import type { Course, UserProfile } from '@/types'
import { bestGradeFor } from './eligibility'

/**
 * Weighted match score (0–100).
 *
 * Components:
 *  - O'level grade quality .... 25%
 *  - JAMB proximity to cut-off . 30%
 *  - University preference ..... 15%
 *  - Catchment/ELDS advantage .. 15%
 *  - Career alignment .......... 10%
 *  - Competitiveness penalty ...  -5%
 */
export function calculateMatchScore(course: Course, profile: UserProfile): number {
  let score = 0

  // O'level grade quality (25%)
  const relevantSubjects = course.olevelRequirements.filter((r) => r.isMandatory)
  if (relevantSubjects.length > 0) {
    const gradeScores = relevantSubjects.map((req) => {
      const bestGrade = bestGradeFor(req, profile.waecGrades)
      // Normalize: 1 (A1) = 100, 6 (C6) = 50, 9 (F9) = 0
      return bestGrade <= 9 ? Math.max(0, ((10 - bestGrade) / 9) * 100) : 0
    })
    const avgGradeScore =
      gradeScores.reduce((a, b) => a + b, 0) / gradeScores.length
    score += avgGradeScore * 0.25
  }

  // JAMB score proximity (30%)
  if (profile.jambScore && course.predictedCutoff.merit != null) {
    const diff = Math.abs(profile.jambScore - course.predictedCutoff.merit)
    const proximityScore = Math.max(0, 100 - diff * 0.5) // 200 diff = 0
    score += proximityScore * 0.3
  } else {
    score += 50 * 0.3 // Neutral if no JAMB
  }

  // University preference (15%)
  if (profile.preferredUniversities.includes(course.universityId)) {
    score += 100 * 0.15
  }

  // Catchment/ELDS advantage (15%)
  const isCatchment = course.catchmentStates.includes(profile.stateOfOrigin)
  if (isCatchment) score += 100 * 0.1
  if (profile.isELDS && course.isELDS) score += 100 * 0.05

  // Career alignment (10%)
  if (
    profile.preferredCourses.some(
      (pc) =>
        course.name.toLowerCase().includes(pc.toLowerCase()) ||
        pc.toLowerCase().includes(course.name.toLowerCase())
    )
  ) {
    score += 100 * 0.1
  }

  // Competitiveness penalty (5%)
  if ((course.predictedCutoff.merit ?? 0) > 280) score -= 10

  return Math.max(0, Math.min(100, Math.round(score)))
}
