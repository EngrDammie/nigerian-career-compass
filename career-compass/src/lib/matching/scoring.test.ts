import { describe, it, expect } from 'vitest'
import { calculateMatchScore } from './scoring'
import { makeCourse, makeProfile } from './fixtures'

describe('calculateMatchScore', () => {
  it('computes the full weighted score for an ideal profile', () => {
    // Grades A1+A1 → 25 pts, JAMB exact cut-off → 30 pts, preferred uni → 15 pts,
    // catchment → 10 pts, career alignment → 10 pts = 90
    const course = makeCourse()
    const profile = makeProfile({ preferredCourses: ['Computer Science'] })
    expect(calculateMatchScore(course, profile)).toBe(90)
  })

  it('uses a neutral JAMB component when no JAMB score is given', () => {
    // 25 (grades) + 15 (neutral) + 15 (uni) + 10 (catchment) + 0 = 65
    const course = makeCourse()
    const profile = makeProfile({ jambScore: null })
    expect(calculateMatchScore(course, profile)).toBe(65)
  })

  it('penalises courses with a merit cut-off above 280', () => {
    const competitive = makeCourse({
      predictedCutoff: { merit: 290, confidence: 0.8, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    })
    const profile = makeProfile({ jambScore: 290, preferredCourses: ['Computer Science'] })
    // 25 + 30 + 15 + 10 + 10 - 10 = 80
    expect(calculateMatchScore(competitive, profile)).toBe(80)
  })

  it('drops the O-level component when mandatory grades are missing', () => {
    const course = makeCourse()
    const profile = makeProfile({ waecGrades: {}, jambScore: null, preferredUniversities: [], stateOfOrigin: 'Kano' })
    // grades → 0, neutral JAMB 15, no uni 0, no catchment 0, no career 0
    expect(calculateMatchScore(course, profile)).toBe(15)
  })

  it('scores better grades higher than worse grades', () => {
    const course = makeCourse()
    const good = makeProfile({ waecGrades: { English: 1, Mathematics: 1 } })
    const bad = makeProfile({ waecGrades: { English: 6, Mathematics: 6 } })
    expect(calculateMatchScore(course, good)).toBeGreaterThan(calculateMatchScore(course, bad))
  })

  it('rewards university preference', () => {
    const course = makeCourse()
    const prefers = makeProfile({ preferredUniversities: ['UNILAG'] })
    const doesnt = makeProfile({ preferredUniversities: ['UI'] })
    expect(calculateMatchScore(course, prefers) - calculateMatchScore(course, doesnt)).toBe(15)
  })

  it('rewards catchment but not non-catchment students', () => {
    const course = makeCourse()
    const inside = makeProfile({ stateOfOrigin: 'Lagos' })
    const outside = makeProfile({ stateOfOrigin: 'Kano' })
    expect(calculateMatchScore(course, inside) - calculateMatchScore(course, outside)).toBe(10)
  })

  it('adds ELDS bonus only when both student and course qualify', () => {
    const eldsCourse = makeCourse({ isELDS: true })
    const eldsStudent = makeProfile({ isELDS: true })
    const nonEldsStudent = makeProfile({ isELDS: false })
    expect(
      calculateMatchScore(eldsCourse, eldsStudent) -
      calculateMatchScore(eldsCourse, nonEldsStudent)
    ).toBe(5)

    const regularCourse = makeCourse({ isELDS: false })
    expect(
      calculateMatchScore(regularCourse, eldsStudent) -
      calculateMatchScore(regularCourse, nonEldsStudent)
    ).toBe(0)
  })

  it('rewards career alignment case-insensitively', () => {
    const course = makeCourse()
    const aligned = makeProfile({ preferredCourses: ['computer science'] })
    const notAligned = makeProfile({ preferredCourses: ['Law'] })
    expect(calculateMatchScore(course, aligned) - calculateMatchScore(course, notAligned)).toBe(10)
  })

  it('always returns a value between 0 and 100', () => {
    const course = makeCourse()
    const great = makeProfile({
      waecGrades: { English: 1, Mathematics: 1, Physics: 1, Chemistry: 1 },
      jambScore: 400,
      preferredCourses: ['Computer Science'],
    })
    const terrible = makeProfile({
      waecGrades: { English: 9, Mathematics: 9 },
      jambScore: 100,
      preferredUniversities: [],
      stateOfOrigin: 'Kano',
    })
    for (const profile of [great, terrible]) {
      const score = calculateMatchScore(course, profile)
      expect(score).toBeGreaterThanOrEqual(0)
      expect(score).toBeLessThanOrEqual(100)
    }
  })
})
