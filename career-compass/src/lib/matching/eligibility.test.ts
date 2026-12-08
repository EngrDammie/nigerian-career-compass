import { describe, it, expect } from 'vitest'
import {
  bestGradeFor,
  checkRequirements,
  meetsMandatoryRequirements,
} from './eligibility'
import { makeCourse, makeProfile } from './fixtures'

describe('bestGradeFor', () => {
  it('returns the grade of the required subject', () => {
    expect(bestGradeFor({ subject: 'English' }, { English: 3 })).toBe(3)
  })

  it('returns 99 when the subject was not taken', () => {
    expect(bestGradeFor({ subject: 'English' }, {})).toBe(99)
  })

  it('uses an alternative subject when the primary one is missing', () => {
    const req = { subject: 'Government', alternatives: ['Commerce', 'History'] }
    expect(bestGradeFor(req, { Commerce: 4 })).toBe(4)
  })

  it('picks the better of primary and alternative grades', () => {
    const req = { subject: 'Government', alternatives: ['Commerce'] }
    expect(bestGradeFor(req, { Government: 7, Commerce: 4 })).toBe(4)
    expect(bestGradeFor(req, { Government: 2, Commerce: 5 })).toBe(2)
  })

  it('ignores alternatives that were not taken', () => {
    const req = { subject: 'Government', alternatives: ['IRK', 'History'] }
    expect(bestGradeFor(req, { Government: 5 })).toBe(5)
  })
})

describe('checkRequirements', () => {
  it('marks each requirement met/unmet with the actual grade', () => {
    const course = makeCourse()
    const profile = makeProfile({ waecGrades: { English: 2, Mathematics: 7 } })
    const status = checkRequirements(course, profile)

    const english = status.find((s) => s.subject === 'English')!
    expect(english).toMatchObject({ required: 6, actual: 2, met: true, isMandatory: true })

    const maths = status.find((s) => s.subject === 'Mathematics')!
    expect(maths).toMatchObject({ required: 6, actual: 7, met: false })
  })

  it('reports actual: null when the subject was not taken', () => {
    const course = makeCourse()
    const status = checkRequirements(course, makeProfile({ waecGrades: {} }))
    const physics = status.find((s) => s.subject === 'Physics')!
    expect(physics.actual).toBeNull()
    expect(physics.met).toBe(false)
  })

  it('treats exactly the required grade as met', () => {
    const course = makeCourse()
    const profile = makeProfile({ waecGrades: { English: 6, Mathematics: 6 } })
    const status = checkRequirements(course, profile)
    expect(status.find((s) => s.subject === 'English')!.met).toBe(true)
  })
})

describe('meetsMandatoryRequirements', () => {
  it('is true when every mandatory subject is satisfied', () => {
    expect(meetsMandatoryRequirements(makeCourse(), makeProfile())).toBe(true)
  })

  it('is false when a mandatory subject is below the requirement', () => {
    const profile = makeProfile({ waecGrades: { English: 1, Mathematics: 8 } })
    expect(meetsMandatoryRequirements(makeCourse(), profile)).toBe(false)
  })

  it('is false when a mandatory subject is missing entirely', () => {
    const profile = makeProfile({ waecGrades: { English: 1 } })
    expect(meetsMandatoryRequirements(makeCourse(), profile)).toBe(false)
  })

  it('ignores non-mandatory subjects', () => {
    const profile = makeProfile({ waecGrades: { English: 1, Mathematics: 1, Physics: 9 } })
    expect(meetsMandatoryRequirements(makeCourse(), profile)).toBe(true)
  })
})
