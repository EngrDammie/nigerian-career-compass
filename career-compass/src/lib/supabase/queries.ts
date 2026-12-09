import type {
  CareerPath,
  Course,
  CutoffRecord,
  OLevelReq,
  PredictedCutoff,
} from '@/types'
import { MOCK_COURSES } from '@/data/mock-courses'
import { getSupabase } from './client'

/** snake_case row shape of the public.courses table. */
export interface CourseRow {
  id: string
  university_id: string
  name: string
  faculty: string
  track: string
  duration_years: number
  utme_subjects: string[]
  olevel_requirements: OLevelReq[]
  cutoff_history: CutoffRecord[]
  predicted_cutoff: PredictedCutoff
  post_utme_type: string
  /** PostgREST may return numeric columns as strings. */
  post_utme_weight: number | string
  catchment_states: string[]
  is_elds: boolean
  career_paths: CareerPath[]
  related_course_ids: string[]
  accreditation_status: string
  session: string
  last_verified: string | null
  source: string | null
}

/** University name lookup used to fill Course.university. */
export interface UniversityRow {
  id: string
  name: string
}

/** Map a database row to the app's domain Course type. */
export function rowToCourse(row: CourseRow, universityName: string): Course {
  return {
    id: row.id,
    name: row.name,
    university: universityName,
    universityId: row.university_id,
    faculty: row.faculty,
    track: row.track as Course['track'],
    durationYears: row.duration_years,
    utmeSubjects: row.utme_subjects,
    olevelRequirements: row.olevel_requirements,
    cutoffHistory: row.cutoff_history,
    predictedCutoff: row.predicted_cutoff,
    postUtmeType: row.post_utme_type as Course['postUtmeType'],
    postUtmeWeight: Number(row.post_utme_weight),
    catchmentStates: row.catchment_states,
    isELDS: row.is_elds,
    careerPaths: row.career_paths,
    relatedCourseIds: row.related_course_ids,
    accreditationStatus: row.accreditation_status as Course['accreditationStatus'],
  }
}

/**
 * Load all courses. Uses Supabase when configured; otherwise falls
 * back to the bundled mock catalogue so local development works
 * without any credentials.
 */
export async function fetchCourses(): Promise<Course[]> {
  const supabase = getSupabase()
  if (!supabase) return MOCK_COURSES

  const [{ data: courses, error: coursesError }, { data: universities, error: unisError }] =
    await Promise.all([
      supabase.from('courses').select('*'),
      supabase.from('universities').select('id, name'),
    ])

  if (coursesError || unisError || !courses || courses.length === 0) {
    return MOCK_COURSES
  }

  const uniNames = new Map(
    ((universities ?? []) as UniversityRow[]).map((u) => [u.id, u.name])
  )

  return (courses as CourseRow[]).map((row) =>
    rowToCourse(row, uniNames.get(row.university_id) ?? row.university_id)
  )
}
