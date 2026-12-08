import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Chip'
import { ScoreRing } from '@/components/ui/ScoreRing'
import { cn } from '@/lib/utils'
import { ChevronLeft, Download, Share2, ExternalLink, BookOpen, Briefcase, TrendingUp, MapPin, GraduationCap } from 'lucide-react'

// Types
interface Course {
  id: string
  name: string
  university: string
  universityId: string
  faculty: string
  track: 'science' | 'commercial' | 'arts'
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
  accreditationStatus: 'full' | 'interim' | 'denied'
}

interface OLevelReq {
  subject: string
  minGrade: number
  isMandatory: boolean
  alternatives?: string[]
}

interface CutoffRecord {
  year: string
  merit: number
  catchment?: number
  elds?: number
  source: string
}

interface PredictedCutoff {
  merit: number
  confidence: number
  predictionDate: string
  modelVersion: string
}

interface CareerPath {
  role: string
  level: 'entry' | 'mid' | 'senior'
  salaryRange: string
  description: string
}

interface UserProfile {
  waecGrades: Record<string, number>
  track: 'science' | 'commercial' | 'arts' | null
  jambScore: number | null
  preferredUniversities: string[]
  stateOfOrigin: string
  isELDS: boolean
  preferredCourses: string[]
}

type Tier = 'match' | 'reach' | 'safety'

interface SubjectStatusItem {
  subject: string
  required: number
  actual: number | null
  met: boolean
  isMandatory: boolean
}

interface MatchedCourse extends Course {
  matchScore: number
  tier: Tier
  explanation: string
  requirementsMet: boolean
  subjectStatus: SubjectStatusItem[]
}

// Mock course data (in production, this comes from Supabase)
const MOCK_COURSES: Course[] = [
  // Medicine & Health
  {
    id: 'MED-SUR-UNILAG',
    name: 'Medicine and Surgery',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Clinical Sciences',
    track: 'science',
    durationYears: 6,
    utmeSubjects: ['English', 'Physics', 'Chemistry', 'Biology'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
      { subject: 'Biology', minGrade: 6, isMandatory: true },
    ],
    cutoffHistory: [
      { year: '2024', merit: 285, catchment: 270, elds: 250, source: 'UNILAG' },
      { year: '2023', merit: 280, catchment: 265, elds: 245, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 285, confidence: 0.82, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.4,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'House Officer', level: 'entry', salaryRange: '₦180k–250k/mo', description: '1-year mandatory internship' },
      { role: 'Medical Officer', level: 'mid', salaryRange: '₦300k–600k/mo', description: 'After NYSC, 2-5 years experience' },
      { role: 'Consultant/Specialist', level: 'senior', salaryRange: '₦800k–2M+/mo', description: 'Post-residency, fellowship' },
    ],
    relatedCourseIds: ['NURSING-UNILAG', 'PHARMACY-UNILAG', 'PHYSIOTHERAPY-UNILAG'],
    accreditationStatus: 'full',
  },
  {
    id: 'NURSING-UNILAG',
    name: 'Nursing Science',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Clinical Sciences',
    track: 'science',
    durationYears: 5,
    utmeSubjects: ['English', 'Physics', 'Chemistry', 'Biology'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
      { subject: 'Biology', minGrade: 6, isMandatory: true },
    ],
    cutoffHistory: [
      { year: '2024', merit: 245, catchment: 230, elds: 215, source: 'UNILAG' },
      { year: '2023', merit: 240, catchment: 225, elds: 210, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 250, confidence: 0.78, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.35,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Staff Nurse', level: 'entry', salaryRange: '₦120k–180k/mo', description: 'Hospital/clinical setting' },
      { role: 'Nurse Manager', level: 'mid', salaryRange: '₦200k–350k/mo', description: '5-10 years experience' },
      { role: 'Chief Nursing Officer', level: 'senior', salaryRange: '₦400k–700k/mo', description: 'Leadership roles' },
    ],
    relatedCourseIds: ['MED-SUR-UNILAG', 'MIDWIFERY-UNILAG', 'PUBLIC-HEALTH-UNILAG'],
    accreditationStatus: 'full',
  },
  {
    id: 'PHARMACY-UNILAG',
    name: 'Pharmacy',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Pharmacy',
    track: 'science',
    durationYears: 5,
    utmeSubjects: ['English', 'Physics', 'Chemistry', 'Biology'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
      { subject: 'Biology', minGrade: 6, isMandatory: true },
    ],
    cutoffHistory: [
      { year: '2024', merit: 260, catchment: 245, elds: 230, source: 'UNILAG' },
      { year: '2023', merit: 255, catchment: 240, elds: 225, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 265, confidence: 0.8, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.35,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Pharmacist Intern', level: 'entry', salaryRange: '₦100k–150k/mo', description: '1-year internship' },
      { role: 'Community/Hospital Pharmacist', level: 'mid', salaryRange: '₦250k–500k/mo', description: 'Retail, hospital, industry' },
      { role: 'Pharmacy Manager/Owner', level: 'senior', salaryRange: '₦600k–1.5M/mo', description: 'Own practice or leadership' },
    ],
    relatedCourseIds: ['MED-SUR-UNILAG', 'PHARMACOLOGY-UNILAG'],
    accreditationStatus: 'full',
  },
  // Engineering
  {
    id: 'COMP-ENG-UNILAG',
    name: 'Computer Engineering',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Engineering',
    track: 'science',
    durationYears: 5,
    utmeSubjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
      { subject: 'Further Mathematics', minGrade: 6, isMandatory: false, alternatives: ['Computer Studies', 'Technical Drawing'] },
    ],
    cutoffHistory: [
      { year: '2024', merit: 250, catchment: 235, elds: 220, source: 'UNILAG' },
      { year: '2023', merit: 245, catchment: 230, elds: 215, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 255, confidence: 0.75, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.4,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Junior Software/Hardware Engineer', level: 'entry', salaryRange: '₦200k–400k/mo', description: 'Tech companies, startups' },
      { role: 'Senior Engineer/Team Lead', level: 'mid', salaryRange: '₦600k–1.2M/mo', description: '5+ years, specialization' },
      { role: 'Engineering Manager/CTO', level: 'senior', salaryRange: '₦1.5M–5M+/mo', description: 'Leadership, architecture' },
    ],
    relatedCourseIds: ['COMP-SCI-UNILAG', 'ELEC-ENG-UNILAG', 'MECH-ENG-UNILAG'],
    accreditationStatus: 'full',
  },
  {
    id: 'ELEC-ENG-UNILAG',
    name: 'Electrical/Electronics Engineering',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Engineering',
    track: 'science',
    durationYears: 5,
    utmeSubjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
    ],
    cutoffHistory: [
      { year: '2024', merit: 240, catchment: 225, elds: 210, source: 'UNILAG' },
      { year: '2023', merit: 235, catchment: 220, elds: 205, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 245, confidence: 0.77, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.4,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Graduate Engineer', level: 'entry', salaryRange: '₦180k–300k/mo', description: 'Power, telecoms, manufacturing' },
      { role: 'Project Engineer', level: 'mid', salaryRange: '₦400k–800k/mo', description: 'Project management, design' },
      { role: 'Chief Engineer/Director', level: 'senior', salaryRange: '₦1M–3M+/mo', description: 'Executive engineering roles' },
    ],
    relatedCourseIds: ['COMP-ENG-UNILAG', 'MECH-ENG-UNILAG', 'CIVIL-ENG-UNILAG'],
    accreditationStatus: 'full',
  },
  // Computer Science
  {
    id: 'COMP-SCI-UNILAG',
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
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
    ],
    cutoffHistory: [
      { year: '2024', merit: 255, catchment: 240, elds: 225, source: 'UNILAG' },
      { year: '2023', merit: 250, catchment: 235, elds: 220, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 260, confidence: 0.79, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.4,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Junior Developer', level: 'entry', salaryRange: '₦200k–450k/mo', description: 'Web, mobile, backend' },
      { role: 'Senior Developer/Architect', level: 'mid', salaryRange: '₦800k–2M/mo', description: 'Specialization, leadership' },
      { role: 'Tech Lead/Engineering Manager', level: 'senior', salaryRange: '₦2M–5M+/mo', description: 'Team leadership, strategy' },
    ],
    relatedCourseIds: ['COMP-ENG-UNILAG', 'SOFTWARE-ENG-UNILAG', 'DATA-SCI-UNILAG'],
    accreditationStatus: 'full',
  },
  // Commercial courses
  {
    id: 'ACCOUNTING-UNILAG',
    name: 'Accounting',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Management Sciences',
    track: 'commercial',
    durationYears: 4,
    utmeSubjects: ['English', 'Mathematics', 'Economics', 'Accounting'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Economics', minGrade: 6, isMandatory: true },
      { subject: 'Accounting', minGrade: 6, isMandatory: false, alternatives: ['Commerce', 'Government'] },
    ],
    cutoffHistory: [
      { year: '2024', merit: 235, catchment: 220, elds: 205, source: 'UNILAG' },
      { year: '2023', merit: 230, catchment: 215, elds: 200, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 240, confidence: 0.76, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.35,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Audit Trainee', level: 'entry', salaryRange: '₦120k–200k/mo', description: 'Big 4 firms, corporate' },
      { role: 'Senior Accountant/Analyst', level: 'mid', salaryRange: '₦300k–600k/mo', description: 'ICAN/ACCA qualified' },
      { role: 'Finance Manager/CFO', level: 'senior', salaryRange: '₦800k–3M+/mo', description: 'Executive finance roles' },
    ],
    relatedCourseIds: ['BANKING-UNILAG', 'FINANCE-UNILAG', 'ACTUARIAL-UNILAG'],
    accreditationStatus: 'full',
  },
  {
    id: 'BUSINESS-ADMIN-UNILAG',
    name: 'Business Administration',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Management Sciences',
    track: 'commercial',
    durationYears: 4,
    utmeSubjects: ['English', 'Mathematics', 'Economics', 'Government'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Economics', minGrade: 6, isMandatory: true },
      { subject: 'Government', minGrade: 6, isMandatory: false, alternatives: ['Commerce', 'Geography'] },
    ],
    cutoffHistory: [
      { year: '2024', merit: 220, catchment: 205, elds: 190, source: 'UNILAG' },
      { year: '2023', merit: 215, catchment: 200, elds: 185, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 225, confidence: 0.74, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.35,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Management Trainee', level: 'entry', salaryRange: '₦100k–180k/mo', description: 'Corporate graduate programs' },
      { role: 'Business Analyst/Manager', level: 'mid', salaryRange: '₦300k–700k/mo', description: 'Strategy, operations' },
      { role: 'General Manager/Director', level: 'senior', salaryRange: '₦1M–4M+/mo', description: 'Executive leadership' },
    ],
    relatedCourseIds: ['ACCOUNTING-UNILAG', 'HR-MGMT-UNILAG', 'MARKETING-UNILAG'],
    accreditationStatus: 'full',
  },
  // Arts courses
  {
    id: 'LAW-UNILAG',
    name: 'Law',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Law',
    track: 'arts',
    durationYears: 5,
    utmeSubjects: ['English', 'Literature', 'Government', 'CRK'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Literature', minGrade: 6, isMandatory: true },
      { subject: 'Government', minGrade: 6, isMandatory: true },
      { subject: 'CRK', minGrade: 6, isMandatory: false, alternatives: ['IRK', 'History'] },
    ],
    cutoffHistory: [
      { year: '2024', merit: 275, catchment: 260, elds: 245, source: 'UNILAG' },
      { year: '2023', merit: 270, catchment: 255, elds: 240, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 280, confidence: 0.81, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.45,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Law School Student', level: 'entry', salaryRange: '₦0 (study)', description: '1-year Nigerian Law School' },
      { role: 'Associate Lawyer', level: 'mid', salaryRange: '₦200k–500k/mo', description: 'Law firms, corporate counsel' },
      { role: 'Senior Counsel/Partner', level: 'senior', salaryRange: '₦1M–10M+/mo', description: 'Partnership, judgeship, SAN' },
    ],
    relatedCourseIds: ['POL-SCI-UNILAG', 'CRIMINOLOGY-UNILAG', 'INTL-REL-UNILAG'],
    accreditationStatus: 'full',
  },
  {
    id: 'MASS-COMM-UNILAG',
    name: 'Mass Communication',
    university: 'University of Lagos',
    universityId: 'UNILAG',
    faculty: 'Communication',
    track: 'arts',
    durationYears: 4,
    utmeSubjects: ['English', 'Literature', 'Government', 'Economics'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Literature', minGrade: 6, isMandatory: true },
      { subject: 'Government', minGrade: 6, isMandatory: true },
      { subject: 'Economics', minGrade: 6, isMandatory: false, alternatives: ['CRK', 'IRK'] },
    ],
    cutoffHistory: [
      { year: '2024', merit: 230, catchment: 215, elds: 200, source: 'UNILAG' },
      { year: '2023', merit: 225, catchment: 210, elds: 195, source: 'UNILAG' },
    ],
    predictedCutoff: { merit: 235, confidence: 0.75, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'cbt',
    postUtmeWeight: 0.35,
    catchmentStates: ['Lagos', 'Ogun'],
    isELDS: false,
    careerPaths: [
      { role: 'Junior Reporter/Producer', level: 'entry', salaryRange: '₦80k–150k/mo', description: 'Media houses, agencies' },
      { role: 'Senior Journalist/PR Manager', level: 'mid', salaryRange: '₦250k–500k/mo', description: 'Editing, strategy, corporate comms' },
      { role: 'Editor-in-Chief/Director', level: 'senior', salaryRange: '₦600k–2M+/mo', description: 'Media leadership' },
    ],
    relatedCourseIds: ['JOURNALISM-UNILAG', 'PR-ADVERT-UNILAG', 'BROADCASTING-UNILAG'],
    accreditationStatus: 'full',
  },
  // More universities - UI
  {
    id: 'MED-SUR-UI',
    name: 'Medicine and Surgery',
    university: 'University of Ibadan',
    universityId: 'UI',
    faculty: 'Clinical Sciences',
    track: 'science',
    durationYears: 6,
    utmeSubjects: ['English', 'Physics', 'Chemistry', 'Biology'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
      { subject: 'Biology', minGrade: 6, isMandatory: true },
    ],
    cutoffHistory: [
      { year: '2024', merit: 290, catchment: 275, elds: 260, source: 'UI' },
      { year: '2023', merit: 285, catchment: 270, elds: 255, source: 'UI' },
    ],
    predictedCutoff: { merit: 295, confidence: 0.83, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'screening',
    postUtmeWeight: 0.5,
    catchmentStates: ['Oyo', 'Osun', 'Ogun', 'Kwara'],
    isELDS: false,
    careerPaths: [
      { role: 'House Officer', level: 'entry', salaryRange: '₦180k–250k/mo', description: '1-year mandatory internship' },
      { role: 'Medical Officer', level: 'mid', salaryRange: '₦300k–600k/mo', description: 'After NYSC, 2-5 years experience' },
      { role: 'Consultant/Specialist', level: 'senior', salaryRange: '₦800k–2M+/mo', description: 'Post-residency, fellowship' },
    ],
    relatedCourseIds: ['NURSING-UI', 'PHARMACY-UI', 'PHYSIOTHERAPY-UI'],
    accreditationStatus: 'full',
  },
  {
    id: 'COMP-SCI-UI',
    name: 'Computer Science',
    university: 'University of Ibadan',
    universityId: 'UI',
    faculty: 'Technology',
    track: 'science',
    durationYears: 4,
    utmeSubjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Mathematics', minGrade: 6, isMandatory: true },
      { subject: 'Physics', minGrade: 6, isMandatory: true },
      { subject: 'Chemistry', minGrade: 6, isMandatory: true },
    ],
    cutoffHistory: [
      { year: '2024', merit: 265, catchment: 250, elds: 235, source: 'UI' },
      { year: '2023', merit: 260, catchment: 245, elds: 230, source: 'UI' },
    ],
    predictedCutoff: { merit: 270, confidence: 0.8, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'screening',
    postUtmeWeight: 0.5,
    catchmentStates: ['Oyo', 'Osun', 'Ogun', 'Kwara'],
    isELDS: false,
    careerPaths: [
      { role: 'Junior Developer', level: 'entry', salaryRange: '₦200k–450k/mo', description: 'Web, mobile, backend' },
      { role: 'Senior Developer/Architect', level: 'mid', salaryRange: '₦800k–2M/mo', description: 'Specialization, leadership' },
      { role: 'Tech Lead/Engineering Manager', level: 'senior', salaryRange: '₦2M–5M+/mo', description: 'Team leadership, strategy' },
    ],
    relatedCourseIds: ['COMP-ENG-UI', 'DATA-SCI-UI', 'SOFTWARE-ENG-UI'],
    accreditationStatus: 'full',
  },
  {
    id: 'LAW-UI',
    name: 'Law',
    university: 'University of Ibadan',
    universityId: 'UI',
    faculty: 'Law',
    track: 'arts',
    durationYears: 5,
    utmeSubjects: ['English', 'Literature', 'Government', 'CRK'],
    olevelRequirements: [
      { subject: 'English', minGrade: 6, isMandatory: true },
      { subject: 'Literature', minGrade: 6, isMandatory: true },
      { subject: 'Government', minGrade: 6, isMandatory: true },
      { subject: 'CRK', minGrade: 6, isMandatory: false, alternatives: ['IRK', 'History'] },
    ],
    cutoffHistory: [
      { year: '2024', merit: 280, catchment: 265, elds: 250, source: 'UI' },
      { year: '2023', merit: 275, catchment: 260, elds: 245, source: 'UI' },
    ],
    predictedCutoff: { merit: 285, confidence: 0.82, predictionDate: '2026-01-15', modelVersion: 'v1.0' },
    postUtmeType: 'screening',
    postUtmeWeight: 0.5,
    catchmentStates: ['Oyo', 'Osun', 'Ogun', 'Kwara'],
    isELDS: false,
    careerPaths: [
      { role: 'Law School Student', level: 'entry', salaryRange: '₦0 (study)', description: '1-year Nigerian Law School' },
      { role: 'Associate Lawyer', level: 'mid', salaryRange: '₦200k–500k/mo', description: 'Law firms, corporate counsel' },
      { role: 'Senior Counsel/Partner', level: 'senior', salaryRange: '₦1M–10M+/mo', description: 'Partnership, judgeship, SAN' },
    ],
    relatedCourseIds: ['POL-SCI-UI', 'CRIMINOLOGY-UI', 'INTL-REL-UI'],
    accreditationStatus: 'full',
  },
]

// Matching engine
function calculateMatchScore(course: Course, profile: UserProfile): number {
  let score = 0

  // O'level grade quality (25%)
  const relevantSubjects = course.olevelRequirements.filter(r => r.isMandatory)
  if (relevantSubjects.length > 0) {
    const gradeScores = relevantSubjects.map(req => {
      const userGrade = profile.waecGrades[req.subject]
      const altGrade = req.alternatives?.find(a => profile.waecGrades[a])
      const bestGrade = Math.min(
        userGrade ?? 99,
        altGrade ? profile.waecGrades[altGrade] ?? 99 : 99
      )
      // Normalize: 1 (A1) = 100, 6 (C6) = 50, 9 (F9) = 0
      return bestGrade <= 9 ? Math.max(0, (10 - bestGrade) / 9 * 100) : 0
    })
    const avgGradeScore = gradeScores.reduce((a, b) => a + b, 0) / gradeScores.length
    score += avgGradeScore * 0.25
  }

  // JAMB score proximity (30%)
  if (profile.jambScore && course.predictedCutoff) {
    const diff = Math.abs(profile.jambScore - course.predictedCutoff.merit)
    const proximityScore = Math.max(0, 100 - diff * 0.5) // 200 diff = 0
    score += proximityScore * 0.3
  } else {
    score += 50 * 0.3 // Neutral if no JAMB
  }

  // University preference (15%)
  if (profile.preferredUniversities.includes(course.universityId)) {
    score += 100 * 0.15
  }

  // Catchment/ELDS advantage (15%)
  const isCatchment = course.catchmentStates.includes(profile.stateOfOrigin)
  if (isCatchment) score += 100 * 0.1
  if (profile.isELDS && course.isELDS) score += 100 * 0.05

  // Career alignment (10%)
  if (profile.preferredCourses.some(pc =>
    course.name.toLowerCase().includes(pc.toLowerCase()) ||
    pc.toLowerCase().includes(course.name.toLowerCase())
  )) {
    score += 100 * 0.1
  }

  // Competitiveness penalty (5%)
  if (course.predictedCutoff.merit > 280) score -= 10

  return Math.max(0, Math.min(100, Math.round(score)))
}

function classifyTier(
  userJamb: number | null,
  predictedCutoff: PredictedCutoff,
  isCatchment: boolean,
  isELDS: boolean
): 'match' | 'reach' | 'safety' {
  if (!userJamb) return 'match'

  const effectiveCutoff = predictedCutoff.merit
    - (isCatchment ? 20 : 0)
    - (isELDS ? 30 : 0)

  const diff = userJamb - effectiveCutoff

  if (diff >= 30) return 'safety'
  if (diff >= -10) return 'match'
  return 'reach'
}

function generateExplanation(
  course: Course,
  profile: UserProfile,
  _score: number,
  _tier: 'match' | 'reach' | 'safety'
): string {
  const reasons: string[] = []

  // O'level
  const olevelMet = course.olevelRequirements
    .filter(r => r.isMandatory)
    .every(req => {
      const userGrade = profile.waecGrades[req.subject]
      const altGrade = req.alternatives?.find(a => profile.waecGrades[a])
      const bestGrade = Math.min(
        userGrade ?? 99,
        altGrade ? profile.waecGrades[altGrade] ?? 99 : 99
      )
      return bestGrade <= req.minGrade
    })
  if (olevelMet) {
    reasons.push('You meet all O\'level requirements')
  } else {
    reasons.push('Check O\'level requirements below')
  }

  // JAMB
  if (profile.jambScore && course.predictedCutoff) {
    const diff = profile.jambScore - course.predictedCutoff.merit
    const isCatchment = course.catchmentStates.includes(profile.stateOfOrigin)
    const effectiveCutoff = course.predictedCutoff.merit - (isCatchment ? 20 : 0) - (profile.isELDS ? 30 : 0)
    if (diff >= 0) {
      reasons.push(`Your JAMB ${profile.jambScore} is ${diff} above the predicted cut-off of ${effectiveCutoff}${isCatchment ? ' (with catchment)' : ''}`)
    } else {
      reasons.push(`Your JAMB ${profile.jambScore} is ${Math.abs(diff)} below the predicted cut-off of ${effectiveCutoff}`)
    }
  }

  // Catchment
  const isCatchment = course.catchmentStates.includes(profile.stateOfOrigin)
  if (isCatchment) {
    reasons.push(`Catchment advantage (${profile.stateOfOrigin})`)
  }

  return reasons.join('. ') + '.'
}

function checkRequirements(course: Course, profile: UserProfile) {
  return course.olevelRequirements.map(req => {
    const userGrade = profile.waecGrades[req.subject]
    const altGrade = req.alternatives?.find(a => profile.waecGrades[a])
    const bestGrade = Math.min(
      userGrade ?? 99,
      altGrade ? profile.waecGrades[altGrade] ?? 99 : 99
    )
    const met = bestGrade <= req.minGrade
    return {
      subject: req.subject,
      required: req.minGrade,
      actual: bestGrade === 99 ? null : bestGrade,
      met,
      isMandatory: req.isMandatory,
    }
  })
}

export function ResultsPage() {
  const navigate = useNavigate()
  const [activeTier, setActiveTier] = useState<'match' | 'reach' | 'safety'>('match')
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Load profile from sessionStorage
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [matchedCourses, setMatchedCourses] = useState<MatchedCourse[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedGrades = sessionStorage.getItem('waecGrades')
    const savedTrack = sessionStorage.getItem('detectedTrack')
    const savedPrefs = sessionStorage.getItem('preferences')

    if (!savedGrades || !savedPrefs) {
      navigate('/enter-grades')
      return
    }

    const waecGrades: Record<string, number> = {}
    Object.entries(JSON.parse(savedGrades)).forEach(([k, v]) => {
      waecGrades[k] = parseInt(v as string)
    })

    const prefs = JSON.parse(savedPrefs)

    const userProfile: UserProfile = {
      waecGrades,
      track: (savedTrack as UserProfile['track']) || 'science',
      jambScore: prefs.jambScore ?? null,
      preferredUniversities: prefs.universities,
      stateOfOrigin: prefs.stateOfOrigin,
      isELDS: prefs.isELDS,
      preferredCourses: prefs.preferredCourses,
    }

    setProfile(userProfile)

    // Run matching
    const results: MatchedCourse[] = MOCK_COURSES
      .filter(course => prefs.universities.includes(course.universityId))
      .map(course => {
        const score = calculateMatchScore(course, userProfile)
        const isCatchment = course.catchmentStates.includes(userProfile.stateOfOrigin)
        const tier = classifyTier(userProfile.jambScore, course.predictedCutoff, isCatchment, userProfile.isELDS)
        const explanation = generateExplanation(course, userProfile, score, tier)
        const subjectStatus = checkRequirements(course, userProfile)
        const requirementsMet = subjectStatus.filter(s => s.isMandatory).every(s => s.met)

        return {
          ...course,
          matchScore: score,
          tier,
          explanation,
          requirementsMet,
          subjectStatus,
        }
      })
      .sort((a, b) => b.matchScore - a.matchScore)

    setMatchedCourses(results)
    setIsLoading(false)
  }, [navigate])

  // Filter courses by tier
  const filteredCourses = useMemo(() =>
    matchedCourses.filter(c => c.tier === activeTier)
  , [matchedCourses, activeTier])

  const tierCounts = useMemo(() => ({
    match: matchedCourses.filter(c => c.tier === 'match').length,
    reach: matchedCourses.filter(c => c.tier === 'reach').length,
    safety: matchedCourses.filter(c => c.tier === 'safety').length,
  }), [matchedCourses])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="mb-4 animate-spin text-[var(--emerald)]">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20" />
            </svg>
          </div>
          <p className="text-[var(--text-2)]">Finding your best matches...</p>
        </div>
      </div>
    )
  }

  if (!profile) return null

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleDownload = () => {
    showToast('PDF download coming soon!', 'success')
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Career Compass Results',
          text: `Found ${matchedCourses.length} course matches`,
          url: window.location.href,
        })
        showToast('Shared successfully!', 'success')
      } catch {}
    } else {
      navigator.clipboard.writeText(window.location.href)
      showToast('Link copied to clipboard!', 'success')
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header with summary */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text)]">
            Your Course Matches
          </h1>
          <p className="text-[var(--text-2)]">
            Based on your WAEC grades, JAMB score, and preferences
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleDownload} className="gap-1.5">
            <Download className="h-4 w-4" />
            PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={handleShare} className="gap-1.5">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </div>

      {/* Tier tabs */}
      <div className="mb-6 border-b border-[var(--border)]">
        <nav className="flex gap-1" role="tablist">
          {(['match', 'reach', 'safety'] as const).map(tier => {
            const tierInfo: Record<string, { label: string; desc: string }> = {
              match: { label: 'Good Fit', desc: 'Your scores are close to the cut-off' },
              reach: { label: 'Stretch', desc: 'Competitive — aim high!' },
              safety: { label: 'Safe Bet', desc: 'Your scores are well above the cut-off' },
            }
            const info = tierInfo[tier]
            return (
              <button
                key={tier}
                role="tab"
                aria-selected={activeTier === tier}
                onClick={() => setActiveTier(tier)}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-2.5 rounded-t-[var(--radius-control)] font-semibold text-xs transition-colors',
                  activeTier === tier
                    ? 'bg-[var(--bg-2)] border-b-2 border-[var(--emerald)] text-[var(--text)]'
                    : 'text-[var(--text-3)] hover:text-[var(--text)] hover:bg-[var(--bg-3)]'
                )}
              >
                <Badge
                  variant={tier}
                  className={cn(
                    'px-2 py-0.5',
                    activeTier === tier ? '' : 'opacity-70'
                  )}
                >
                  {tier.charAt(0).toUpperCase() + tier.slice(1)}
                </Badge>
                <span className="text-[var(--text-2)]">
                  {info.label}
                </span>
                <span className={cn(
                  'px-1.5 py-0.5 text-[var(--text-3)] font-bold rounded-full',
                  activeTier === tier
                    ? 'bg-[var(--emerald)] text-[var(--bg)]'
                    : 'bg-[var(--bg-3)]'
                )}>
                  {tierCounts[tier]}
                </span>
              </button>
            )
          })}
        </nav>
        <div className="mt-3 flex gap-4 overflow-x-auto pb-1">
          {(['match', 'reach', 'safety'] as const).map(tier => {
            const tierInfo: Record<string, { label: string; desc: string }> = {
              match: { label: 'Good Fit', desc: 'Your scores are close to the cut-off' },
              reach: { label: 'Stretch', desc: 'Competitive — aim high!' },
              safety: { label: 'Safe Bet', desc: 'Your scores are well above the cut-off' },
            }
            const info = tierInfo[tier]
            return (
              <span key={tier} className="flex items-center gap-1.5 whitespace-nowrap">
                <span className={cn(
                  'w-2 h-2 rounded-full',
                  tier === 'match' ? 'bg-[var(--tier-match)]' : 
                  tier === 'reach' ? 'bg-[var(--tier-reach)]' : 'bg-[var(--tier-safety)]'
                )} />
                <span className="text-[var(--text-3)] text-xs">
                  {info.label}: {info.desc}
                </span>
              </span>
            )
          })}
        </div>
      </div>

      {/* Results list */}
      {filteredCourses.length === 0 ? (
        <div className="text-center py-12">
          <div className="mb-4 text-[var(--text-3)]">
            <BookOpen className="h-12 w-12 mx-auto opacity-50" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text)] mb-2">
            No {activeTier} courses found
          </h3>
          <p className="text-[var(--text-2)] mb-6 max-w-md mx-auto">
            {activeTier === 'match'
              ? 'Try adding more universities or check if your JAMB score meets requirements.'
              : activeTier === 'reach'
              ? 'Great! No stretch courses — all your matches are achievable.'
              : 'All courses are within reach. Consider adding more competitive universities.'}
          </p>
          <Button variant="secondary" onClick={() => navigate('/preferences')}>
            <ChevronLeft className="h-4 w-4" />
            Adjust Preferences
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCourses.map((course, index) => (
            <CourseCard
              key={course.id}
              course={course}
              index={index}
              isExpanded={expandedCourse === course.id}
              onToggle={() => setExpandedCourse(expandedCourse === course.id ? null : course.id)}
              profile={profile}
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={cn(
          'fixed bottom-6 left-1/2 -translate-x-1/2 z-80',
          'flex items-center gap-3 px-5 py-3 rounded-[var(--radius-control)]',
          'shadow-[var(--shadow)] border-[var(--border-w)] animate-slide-up',
          toast.type === 'success'
            ? 'border-[var(--emerald)] bg-[color-mix(in_srgb,_var(--emerald)_10%,_transparent)]'
            : 'border-[var(--rose)] bg-[color-mix(in_srgb,_var(--rose)_10%,_transparent)]'
        )} role="alert">
          <span className="text-sm font-medium text-[var(--text)]">{toast.message}</span>
        </div>
      )}
    </div>
  )
}

function CourseCard({
  course,
  index,
  isExpanded,
  onToggle,
  profile,
  onDownload,
}: {
  course: MatchedCourse
  index: number
  isExpanded: boolean
  onToggle: () => void
  profile: UserProfile
  onDownload: () => void
}) {
  const tierIcons: Record<'match' | 'reach' | 'safety', string> = {
    match: '✅',
    reach: '🎯',
    safety: '🛡️',
  }

  const isCatchment = course.catchmentStates.includes(profile.stateOfOrigin)

  return (
    <Card className="overflow-hidden transition-all duration-200">
      {/* Collapsed view */}
      <div className="p-4" onClick={onToggle}>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center text-[var(--bg)] text-xl font-extrabold">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-bold text-[var(--text)] truncate">{course.name}</h3>
              <Badge variant={course.tier} className="whitespace-nowrap">
                {tierIcons[course.tier]} {course.tier === 'match' ? 'Good Fit' : course.tier === 'reach' ? 'Stretch' : 'Safe Bet'}
              </Badge>
              {isCatchment && (
                <Badge variant="safety" className="text-xs whitespace-nowrap">
                  📍 Catchment advantage
                </Badge>
              )}
              {course.isELDS && (
                <Badge variant="match" className="text-xs whitespace-nowrap">
                  🎓 ELDS advantage
                </Badge>
              )}
              {course.accreditationStatus !== 'full' && (
                <Badge variant="reach" className="text-xs whitespace-nowrap">
                  ⚠️ {course.accreditationStatus} accreditation
                </Badge>
              )}
            </div>
            <p className="text-sm text-[var(--text-2)] mb-2">
              {course.university} • {course.faculty} • {course.durationYears} years
            </p>
            <div className="flex items-start gap-4 mt-3">
              <ScoreRing score={course.matchScore} size={40} strokeWidth={3.5} showLabel tier={course.tier} />
              <div>
                <p className="text-[var(--text-2)] text-sm leading-relaxed">{course.explanation}</p>
              </div>
            </div>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onToggle(); }}>
              {isExpanded ? 'Show Less' : 'Details'}
            </Button>
          </div>
        </div>
      </div>

      {/* Expanded view */}
      {isExpanded && (
        <div className="border-t border-[var(--border)] bg-[var(--bg-3)]/50 p-4 animate-slide-down">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Requirements */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-[var(--text)] mb-3 flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                O'Level Requirements Check
              </h4>
              <p className="text-xs text-[var(--text-3)] mb-3">
                You need the required grade (or better) in each subject marked with <span className="text-[var(--rose)]">*</span> (mandatory). A1 is best, F9 is a fail.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[var(--text-3)] border-b border-[var(--border)]">
                      <th className="pb-2 pr-4 font-semibold">Subject</th>
                      <th className="pb-2 pr-4 font-semibold">Required</th>
                      <th className="pb-2 pr-4 font-semibold">Your Grade</th>
                      <th className="pb-2 pr-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {course.subjectStatus.map((s, i) => (
                      <tr key={i} className="border-b border-[var(--border)]/50 last:border-0">
                        <td className="py-2 pr-4 font-medium text-[var(--text)]">{s.subject} {s.isMandatory && <span className="text-[var(--rose)] ml-1">*</span>}</td>
                        <td className="py-2 pr-4 text-[var(--text-2)]">{['A1','B2','B3','C4','C5','C6','D7','E8','F9'][s.required - 1]}</td>
                        <td className="py-2 pr-4 text-[var(--text-2)]">
                          {s.actual ? ['A1','B2','B3','C4','C5','C6','D7','E8','F9'][s.actual - 1] : 'Not taken'}
                        </td>
                        <td className="py-2 pr-4">
                          {s.actual === null ? (
                            <Badge variant="reach" className="text-xs">Not taken</Badge>
                          ) : s.met ? (
                            <Badge variant="match" className="text-xs">✓ Met</Badge>
                          ) : (
                            <Badge variant="reach" className="text-xs">✗ Below</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cut-off info */}
            <div>
              <h4 className="font-bold text-[var(--text)] mb-3 flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Predicted Cut-offs (2026/2027)
              </h4>
              <p className="text-xs text-[var(--text-3)] mb-3">
                The cut-off is the minimum JAMB score you need to be considered for admission. Lower is easier to get into.
              </p>
              <div className="space-y-2">
                <div className="p-3 bg-[var(--bg-2)] rounded-[var(--radius-control)]">
                  <div className="text-xs text-[var(--text-3)]">Merit cut-off (open to everyone)</div>
                  <div className="text-2xl font-extrabold text-[var(--text)]">{course.predictedCutoff.merit}</div>
                  <div className="text-xs text-[var(--text-3)]">Confidence: {Math.round(course.predictedCutoff.confidence * 100)}%</div>
                </div>
                {course.catchmentStates.length > 0 && (
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--cyan)]/20 rounded-[var(--radius-control)]">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="h-3 w-3 text-[var(--cyan-ink)]" />
                      <div className="text-xs text-[var(--text-3)]">
                        Catchment ({course.catchmentStates.join(', ')})
                      </div>
                    </div>
                    <div className="text-xl font-bold text-[var(--cyan-ink)]">
                      {course.predictedCutoff.merit - 20}
                    </div>
                    <div className="text-xs text-[var(--cyan-ink)]">
                      ✓ You get -20 points off because {profile.stateOfOrigin} is a catchment state
                    </div>
                  </div>
                )}
                {course.isELDS && (
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--emerald)]/20 rounded-[var(--radius-control)]">
                    <div className="flex items-center gap-2 mb-1">
                      <GraduationCap className="h-3 w-3 text-[var(--emerald-ink)]" />
                      <div className="text-xs text-[var(--text-3)]">
                        ELDS (Educationally Less Developed State)
                      </div>
                    </div>
                    <div className="text-xl font-bold text-[var(--emerald-ink)]">
                      {course.predictedCutoff.merit - 30}
                    </div>
                    <div className="text-xs text-[var(--emerald-ink)]">
                      ✓ You get -30 points off because you are from an ELDS state
                    </div>
                  </div>
                )}
                <div className="p-3 bg-[var(--bg-2)] rounded-[var(--radius-control)]">
                  <div className="text-xs text-[var(--text-3)]">Post-UTME type</div>
                  <div className="font-medium capitalize text-[var(--text)]">{course.postUtmeType.replace('-', ' ')}</div>
                  <div className="text-xs text-[var(--text-3)]">Screening weight: {Math.round(course.postUtmeWeight * 100)}%</div>
                  <p className="text-[var(--text-3)] text-xs mt-1">
                    Post-UTME is a screening test some universities run after JAMB. This shows how much it counts.
                  </p>
                </div>
              </div>
            </div>

            {/* Career paths */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-[var(--text)] mb-3 flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Career Pathways
              </h4>
              <div className="grid gap-3 sm:grid-cols-3">
                {course.careerPaths.map((path, i) => (
                  <div key={i} className="p-4 bg-[var(--bg-2)] border border-[var(--border)] rounded-[var(--radius)]">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        variant={path.level === 'entry' ? 'match' : path.level === 'mid' ? 'safety' : 'reach'}
                        className="text-xs"
                      >
                        {path.level.charAt(0).toUpperCase() + path.level.slice(1)}
                      </Badge>
                      <span className="font-medium text-[var(--text)]">{path.role}</span>
                    </div>
                    <p className="text-sm text-[var(--text-2)] mb-2">{path.salaryRange}</p>
                    <p className="text-xs text-[var(--text-3)]">{path.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Related courses */}
            {course.relatedCourseIds.length > 0 && (
              <div className="lg:col-span-2">
                <h4 className="font-bold text-[var(--text)] mb-3 flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Similar Courses You Might Like
                </h4>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {course.relatedCourseIds.slice(0, 5).map(relatedId => {
                    const related = MOCK_COURSES.find(c => c.id === relatedId)
                    if (!related) return null
                    return (
                      <div key={related.id} className="flex-shrink-0 w-64 p-3 bg-[var(--bg-2)] border border-[var(--border)] rounded-[var(--radius)]">
                        <p className="font-medium text-sm text-[var(--text)] truncate">{related.name}</p>
                        <p className="text-xs text-[var(--text-3)]">{related.university}</p>
                        <Badge variant={related.track} className="mt-1">{related.track}</Badge>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="lg:col-span-2 flex flex-wrap gap-3 pt-4 border-t border-[var(--border)]">
              <Button onClick={onDownload} className="gap-1.5" variant="primary">
                <Download className="h-4 w-4" />
                Download Course Profile
              </Button>
              <Button variant="secondary" className="gap-1.5">
                <ExternalLink className="h-4 w-4" />
                View on University Portal
              </Button>
              <Button variant="ghost" className="gap-1.5">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}