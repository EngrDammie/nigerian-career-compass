import { afterEach, describe, it, expect, vi } from 'vitest'
import { rowToCourse, type CourseRow } from './queries'
import { MOCK_COURSES } from '@/data/mock-courses'

const row: CourseRow = {
  id: 'COMP-SCI-UNILAG',
  university_id: 'UNILAG',
  name: 'Computer Science',
  faculty: 'Science',
  track: 'science',
  duration_years: 4,
  utme_subjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
  olevel_requirements: [
    { subject: 'English', minGrade: 6, isMandatory: true },
    { subject: 'Mathematics', minGrade: 6, isMandatory: true },
  ],
  cutoff_history: [{ year: '2024', merit: 255, catchment: 240, elds: 225, source: 'UNILAG' }],
  predicted_cutoff: {
    merit: 260,
    confidence: 0.79,
    predictionDate: '2026-01-15',
    modelVersion: 'v1.0',
  },
  post_utme_type: 'cbt',
  post_utme_weight: '0.4',
  catchment_states: ['Lagos', 'Ogun'],
  is_elds: false,
  career_paths: [
    { role: 'Junior Developer', level: 'entry', salaryRange: '₦200k–450k/mo', description: 'Web, mobile, backend' },
  ],
  related_course_ids: ['COMP-ENG-UNILAG'],
  accreditation_status: 'full',
  session: '2026/2027',
  last_verified: '2026-12-09',
  source: 'seed:mock-data',
}

describe('rowToCourse', () => {
  it('maps snake_case database columns to the domain Course type', () => {
    const course = rowToCourse(row, 'University of Lagos')
    expect(course).toEqual({
      id: 'COMP-SCI-UNILAG',
      name: 'Computer Science',
      university: 'University of Lagos',
      universityId: 'UNILAG',
      faculty: 'Science',
      track: 'science',
      durationYears: 4,
      utmeSubjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
      olevelRequirements: row.olevel_requirements,
      cutoffHistory: row.cutoff_history,
      predictedCutoff: row.predicted_cutoff,
      postUtmeType: 'cbt',
      postUtmeWeight: 0.4,
      catchmentStates: ['Lagos', 'Ogun'],
      isELDS: false,
      careerPaths: row.career_paths,
      relatedCourseIds: ['COMP-ENG-UNILAG'],
      accreditationStatus: 'full',
    })
  })

  it('falls back to the id when the university name is unknown', () => {
    expect(rowToCourse(row, 'UNILAG').university).toBe('UNILAG')
  })
})

describe('fetchCourses', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('falls back to the bundled catalogue when Supabase is not configured', async () => {
    // Stub the env BEFORE importing, so the client module sees no credentials
    // (a real .env may exist on a developer machine).
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    vi.resetModules()

    const { fetchCourses } = await import('./queries')
    const courses = await fetchCourses()
    expect(courses).toEqual(MOCK_COURSES)
  })
})
