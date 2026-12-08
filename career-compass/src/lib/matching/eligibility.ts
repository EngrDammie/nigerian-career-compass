import type { Course, SubjectStatusItem, UserProfile } from '@/types'

/**
 * Resolve the best grade a user has for a requirement, considering
 * alternative subjects. Returns 99 (worse than F9) when nothing was taken.
 */
export function bestGradeFor(
  req: { subject: string; alternatives?: string[] },
  waecGrades: Record<string, number>
): number {
  const userGrade = waecGrades[req.subject]
  const altGrade = req.alternatives?.find((a) => waecGrades[a])
  return Math.min(
    userGrade ?? 99,
    altGrade ? waecGrades[altGrade] ?? 99 : 99
  )
}

/**
 * Per-subject requirement check for a course, used by the results UI table.
 */
export function checkRequirements(
  course: Course,
  profile: UserProfile
): SubjectStatusItem[] {
  return course.olevelRequirements.map((req) => {
    const bestGrade = bestGradeFor(req, profile.waecGrades)
    return {
      subject: req.subject,
      required: req.minGrade,
      actual: bestGrade === 99 ? null : bestGrade,
      met: bestGrade <= req.minGrade,
      isMandatory: req.isMandatory,
    }
  })
}

/**
 * True when every mandatory O'level requirement is satisfied.
 */
export function meetsMandatoryRequirements(
  course: Course,
  profile: UserProfile
): boolean {
  return course.olevelRequirements
    .filter((r) => r.isMandatory)
    .every((req) => bestGradeFor(req, profile.waecGrades) <= req.minGrade)
}
