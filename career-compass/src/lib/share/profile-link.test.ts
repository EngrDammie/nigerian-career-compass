import { describe, it, expect } from 'vitest'
import { decodeProfile, encodeProfile } from './profile-link'
import type { UserProfile } from '@/types'

const profile: UserProfile = {
  waecGrades: { English: 1, Mathematics: 2, Physics: 3 },
  track: 'science',
  jambScore: 265,
  preferredUniversities: ['UNILAG', 'UI'],
  stateOfOrigin: 'Lagos',
  isELDS: false,
  preferredCourses: ['Medicine'],
}

describe('profile link encoding', () => {
  it('round-trips a profile through encode/decode', () => {
    expect(decodeProfile(encodeProfile(profile))).toEqual(profile)
  })

  it('produces a URL-safe hash fragment', () => {
    const hash = encodeProfile(profile)
    expect(hash.startsWith('#p=')).toBe(true)
    expect(hash).toMatch(/^#p=[A-Za-z0-9\-_]+$/)
  })

  it('returns null for an empty or unrelated hash', () => {
    expect(decodeProfile('')).toBeNull()
    expect(decodeProfile('#section-2')).toBeNull()
  })

  it('returns null for corrupted payloads', () => {
    expect(decodeProfile('#p=%%%not-base64%%%')).toBeNull()
    expect(decodeProfile('#p=' + btoa('not json'))).toBeNull()
  })

  it('returns null when the payload is valid JSON but not a profile', () => {
    expect(decodeProfile('#p=' + btoa(JSON.stringify({ hello: 'world' })))).toBeNull()
  })

  it('handles unicode in course names', () => {
    const unicodeProfile = { ...profile, preferredCourses: ['Medicine 🩺', 'Law'] }
    expect(decodeProfile(encodeProfile(unicodeProfile))).toEqual(unicodeProfile)
  })
})
