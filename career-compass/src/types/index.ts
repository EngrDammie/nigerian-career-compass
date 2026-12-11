// Domain types shared across the app

export type Track = 'science' | 'commercial' | 'arts'
export type Tier = 'match' | 'reach' | 'safety'

export interface OLevelReq {
  subject: string
  minGrade: number // 1 (A1) to 9 (F9); pass is <= the number
  isMandatory: boolean
  alternatives?: string[]
}

export interface CutoffRecord {
  year: string
  merit: number
  catchment?: number
  elds?: number
  source: string
}

export interface PredictedCutoff {
  /** null when no cut-off has been published yet for the course. */
  merit: number | null
  confidence: number
  predictionDate: string
  modelVersion: string
}

export interface CareerPath {
  role: string
  level: 'entry' | 'mid' | 'senior'
  salaryRange: string
  description: string
}

export interface Course {
  id: string
  name: string
  university: string
  universityId: string
  faculty: string
  track: Track
  durationYears: number
  utmeSubjects: string[]
  olevelRequirements: OLevelReq[]
  cutoffHistory: CutoffRecord[]
  predictedCutoff: PredictedCutoff
  postUtmeType: 'cbt' | 'screening' | 'hybrid'
  postUtmeWeight: number
  catchmentStates: string[]
  isELDS: boolean
  careerPaths: CareerPath[]
  relatedCourseIds: string[]
  accreditationStatus: 'full' | 'interim' | 'denied' | 'unknown'
}

export interface UserProfile {
  waecGrades: Record<string, number>
  track: Track | null
  jambScore: number | null
  preferredUniversities: string[]
  stateOfOrigin: string
  isELDS: boolean
  preferredCourses: string[]
}

export interface SubjectStatusItem {
  subject: string
  required: number
  actual: number | null
  met: boolean
  isMandatory: boolean
}

export interface MatchedCourse extends Course {
  matchScore: number
  tier: Tier
  explanation: string
  requirementsMet: boolean
  subjectStatus: SubjectStatusItem[]
}
