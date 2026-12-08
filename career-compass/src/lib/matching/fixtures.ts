import type { Course, UserProfile } from '@/types'

/** Build a fully-valid Course for tests, overriding only what matters. */
export function makeCourse(overrides: Partial<Course> = {}): Course {
  return {
    id: 'TEST-CS-UNILAG',
    name: 'Computer Science',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Science',
    track: 'science',
    durationYears: 4,
    utmeSubjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: false },
    ],
    cutoffHistory: [{ year: '2024', merit: 250, catchment: 235, elds: 220, source: 'UNILAG' }],
    predictedCutoff: {
      merit: 240,
      confidence: 0.8,
      predictionDate: '2026-01-15',
      modelVersion: 'v1.0',
    },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.4,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Developer', level: 'entry', salaryRange: '₦200k–450k/mo', description: 'Build software' },
    ],
    relatedCourseIds: [],
    accreditationStatus: 'full',
    ...overrides,
  }
}

/** Build a fully-valid UserProfile for tests, overriding only what matters. */
export function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    waecGrades: { English: 1, Mathematics: 1, Physics: 2, Chemistry: 2 },
    track: 'science',
    jambScore: 240,
    preferredUniversities: ['UNILAG'],
    stateOfOrigin: 'Lagos',
    isELDS: false,
    preferredCourses: [],
    ...overrides,
  }
}
