import { describe, it, expect } from 'vitest'
import { generateExplanation } from './explain'
import { makeCourse, makeProfile } from './fixtures'

describe('generateExplanation', () => {
  it("confirms O'level requirements when met", () => {
    const text = generateExplanation(makeCourse(), makeProfile(), 80, 'match')
    expect(text).toContain("You meet all O'level requirements")
  })

  it("warns when O'level requirements are not met", () => {
    const profile = makeProfile({ waecGrades: { English: 1, Mathematics: 8 } })
    const text = generateExplanation(makeCourse(), profile, 40, 'reach')
    expect(text).toContain("Check O'level requirements below")
  })

  it('explains a JAMB score above the effective cut-off', () => {
    // merit 240, catchment Lagos → effective 220; JAMB 240 is 20 above
    const text = generateExplanation(makeCourse(), makeProfile(), 80, 'match')
    expect(text).toContain('Your JAMB 240 is 20 above the predicted cut-off of 220 (with catchment)')
  })

  it('explains a JAMB score below the effective cut-off', () => {
    const profile = makeProfile({ jambScore: 200 })
    const text = generateExplanation(makeCourse(), profile, 40, 'reach')
    expect(text).toContain('Your JAMB 200 is 20 below the predicted cut-off of 220')
  })

  it('mentions catchment advantage for catchment students', () => {
    const text = generateExplanation(makeCourse(), makeProfile(), 80, 'match')
    expect(text).toContain('Catchment advantage (Lagos)')
  })

  it('does not mention catchment for non-catchment students', () => {
    const profile = makeProfile({ stateOfOrigin: 'Kano' })
    const text = generateExplanation(makeCourse(), profile, 60, 'match')
    expect(text).not.toContain('Catchment advantage')
  })

  it('omits JAMB commentary when no score was given', () => {
    const text = generateExplanation(makeCourse(), makeProfile({ jambScore: null }), 60, 'match')
    expect(text).not.toContain('JAMB')
  })

  it('always ends with a full stop', () => {
    const text = generateExplanation(makeCourse(), makeProfile(), 80, 'match')
    expect(text.endsWith('.')).toBe(true)
  })
})
