import type { Course, Tier, UserProfile } from '@/types'
import { bestGradeFor } from './eligibility'
import { CATCHMENT_ADJUSTMENT, ELDS_ADJUSTMENT } from './tiering'

/**
 * Human-readable explanation of why a course was matched.
 * Written for students who may not know admission jargon.
 */
export function generateExplanation(
  course: Course,
  profile: UserProfile,
  _score: number,
  _tier: Tier
): string {
  const reasons: string[] = []

  // O'level
  const olevelMet = course.olevelRequirements
    .filter((r) => r.isMandatory)
    .every((req) => bestGradeFor(req, profile.waecGrades) <= req.minGrade)
  if (olevelMet) {
    reasons.push("You meet all O'level requirements")
  } else {
    reasons.push("Check O'level requirements below")
  }

  // JAMB
  if (profile.jambScore && course.predictedCutoff.merit != null) {
    const isCatchment = course.catchmentStates.includes(profile.stateOfOrigin)
    const effectiveCutoff =
      course.predictedCutoff.merit -
      (isCatchment ? CATCHMENT_ADJUSTMENT : 0) -
      (profile.isELDS ? ELDS_ADJUSTMENT : 0)
    const diff = profile.jambScore - effectiveCutoff
    if (diff >= 0) {
      reasons.push(
        `Your JAMB ${profile.jambScore} is ${diff} above the predicted cut-off of ${effectiveCutoff}${isCatchment ? ' (with catchment)' : ''}`
      )
    } else {
      reasons.push(
        `Your JAMB ${profile.jambScore} is ${Math.abs(diff)} below the predicted cut-off of ${effectiveCutoff}`
      )
    }
  }

  // Catchment
  if (course.catchmentStates.includes(profile.stateOfOrigin)) {
    reasons.push(`Catchment advantage (${profile.stateOfOrigin})`)
  }

  return reasons.join('. ') + '.'
}
