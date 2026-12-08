import type { Course, MatchedCourse, UserProfile } from '@/types'
import { checkRequirements, meetsMandatoryRequirements } from './eligibility'
import { generateExplanation } from './explain'
import { calculateMatchScore } from './scoring'
import { classifyTier } from './tiering'

export { calculateMatchScore } from './scoring'
export { classifyTier, CATCHMENT_ADJUSTMENT, ELDS_ADJUSTMENT } from './tiering'
export { generateExplanation } from './explain'
export { checkRequirements, meetsMandatoryRequirements, bestGradeFor } from './eligibility'

/**
 * Run the full matching pipeline for a user profile:
 * filter to preferred universities → score → classify tier →
 * explain → check requirements → sort best-first.
 */
export function matchCourses(
  courses: Course[],
  profile: UserProfile
): MatchedCourse[] {
  return courses
    .filter((course) => profile.preferredUniversities.includes(course.universityId))
    .map((course) => {
      const matchScore = calculateMatchScore(course, profile)
      const isCatchment = course.catchmentStates.includes(profile.stateOfOrigin)
      const tier = classifyTier(
        profile.jambScore,
        course.predictedCutoff,
        isCatchment,
        profile.isELDS
      )
      const explanation = generateExplanation(course, profile, matchScore, tier)
      const subjectStatus = checkRequirements(course, profile)

      return {
        ...course,
        matchScore,
        tier,
        explanation,
        requirementsMet: meetsMandatoryRequirements(course, profile),
        subjectStatus,
      }
    })
    .sort((a, b) => b.matchScore - a.matchScore)
}
