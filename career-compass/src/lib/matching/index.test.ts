import { describe, it, expect } from 'vitest'
import { matchCourses } from './index'
import { makeCourse, makeProfile } from './fixtures'

describe('matchCourses (pipeline)', () => {
  it('only returns courses from preferred universities', () => {
    const courses = [
      makeCourse({ id: 'A', universityId: 'UNILAG' }),
      makeCourse({ id: 'B', universityId: 'UI' }),
      makeCourse({ id: 'C', universityId: 'OAU' }),
    ]
    const profile = makeProfile({ preferredUniversities: ['UNILAG', 'UI'] })
    const ids = matchCourses(courses, profile).map((c) => c.id)
    expect(ids).toEqual(expect.arrayContaining(['A', 'B']))
    expect(ids).not.toContain('C')
  })

  it('returns an empty list when no university is preferred', () => {
    const courses = [makeCourse()]
    expect(matchCourses(courses, makeProfile({ preferredUniversities: [] }))).toEqual([])
  })

  it('sorts results by match score, best first', () => {
    const courses = [
      makeCourse({ id: 'LOW', olevelRequirements: [{ subject: 'English', minGrade: 6, isMandatory: true }] }),
      makeCourse({ id: 'HIGH' }),
    ]
    const profile = makeProfile({ waecGrades: { English: 1, Mathematics: 1 } })
    const results = matchCourses(courses, profile)
    const scores = results.map((c) => c.matchScore)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('attaches tier, explanation, requirement status and subject table', () => {
    const [result] = matchCourses([makeCourse()], makeProfile())
    expect(result.tier).toBe('match')
    expect(result.explanation).toContain("You meet all O'level requirements")
    expect(result.requirementsMet).toBe(true)
    expect(result.subjectStatus.length).toBeGreaterThan(0)
    expect(result.subjectStatus[0]).toHaveProperty('met')
  })

  it('marks requirementsMet false when a mandatory subject fails', () => {
    const profile = makeProfile({ waecGrades: { English: 1, Mathematics: 9 } })
    const [result] = matchCourses([makeCourse()], profile)
    expect(result.requirementsMet).toBe(false)
  })

  it('classifies tiers using catchment adjustments end-to-end', () => {
    // cut-off 240: JAMB 225 is a reach for non-catchment, a match for Lagos catchment
    const course = makeCourse()
    const outsider = matchCourses([course], makeProfile({ jambScore: 225, stateOfOrigin: 'Kano' }))[0]
    const catchment = matchCourses([course], makeProfile({ jambScore: 225, stateOfOrigin: 'Lagos' }))[0]
    expect(outsider.tier).toBe('reach')
    expect(catchment.tier).toBe('match')
  })

  it('does not mutate the input courses', () => {
    const course = makeCourse()
    const snapshot = JSON.stringify(course)
    matchCourses([course], makeProfile())
    expect(JSON.stringify(course)).toBe(snapshot)
  })
})
