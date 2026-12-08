import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Chip'
import { cn } from '@/lib/utils'
import { ChevronRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react'

// WAEC grade options (1 = A1, 9 = F9)
export const GRADE_OPTIONS = [
  { value: '1', label: 'A1 (75-100%)' },
  { value: '2', label: 'B2 (70-74%)' },
  { value: '3', label: 'B3 (65-69%)' },
  { value: '4', label: 'C4 (60-64%)' },
  { value: '5', label: 'C5 (55-59%)' },
  { value: '6', label: 'C6 (50-54%)' },
  { value: '7', label: 'D7 (45-49%)' },
  { value: '8', label: 'E8 (40-44%)' },
  { value: '9', label: 'F9 (0-39%)' },
] as const

type GradeValue = typeof GRADE_OPTIONS[number]['value']

interface SubjectConfig {
  key: string
  label: string
  required: boolean
}

// Core subjects (always shown)
const CORE_SUBJECTS: SubjectConfig[] = [
  { key: 'English', label: 'English Language', required: true },
  { key: 'Mathematics', label: 'Mathematics', required: true },
  { key: 'Physics', label: 'Physics', required: false },
  { key: 'Chemistry', label: 'Chemistry', required: false },
  { key: 'Biology', label: 'Biology', required: false },
]

// Additional subjects (shown when "Add more" clicked)
const ADDITIONAL_SUBJECTS: SubjectConfig[] = [
  { key: 'Economics', label: 'Economics', required: false },
  { key: 'Commerce', label: 'Commerce', required: false },
  { key: 'Accounting', label: 'Financial Accounting', required: false },
  { key: 'Government', label: 'Government', required: false },
  { key: 'Geography', label: 'Geography', required: false },
  { key: 'Literature', label: 'Literature in English', required: false },
  { key: 'History', label: 'History', required: false },
  { key: 'CRK', label: 'Christian Religious Knowledge', required: false },
  { key: 'IRK', label: 'Islamic Religious Knowledge', required: false },
  { key: 'FurtherMaths', label: 'Further Mathematics', required: false },
  { key: 'AgricScience', label: 'Agricultural Science', required: false },
  { key: 'ComputerStudies', label: 'Computer Studies', required: false },
  { key: 'TechnicalDrawing', label: 'Technical Drawing', required: false },
  { key: 'Yoruba', label: 'Yoruba', required: false },
  { key: 'Igbo', label: 'Igbo', required: false },
  { key: 'Hausa', label: 'Hausa', required: false },
  { key: 'French', label: 'French', required: false },
  { key: 'CivicEducation', label: 'Civic Education', required: false },
]

type WAECGrades = Partial<Record<string, GradeValue>>

export type Track = 'science' | 'commercial' | 'arts'

const ALL_SUBJECTS = [...CORE_SUBJECTS, ...ADDITIONAL_SUBJECTS]

const trackLabels: Record<Track, string> = {
  science: 'Science',
  commercial: 'Commercial',
  arts: 'Arts',
}

const trackIcons: Record<Track, string> = {
  science: '🔬',
  commercial: '💼',
  arts: '⚖️',
}

// Track detection logic
function detectTrack(grades: WAECGrades): Track {
  const scienceSubjects = ['Physics', 'Chemistry', 'Biology']
  const commercialSubjects = ['Economics', 'Commerce', 'Accounting']
  const artsSubjects = ['Literature', 'Government', 'History', 'CRK', 'IRK']

  const hasScienceCredit = scienceSubjects.some(s => {
    const grade = grades[s]
    return grade && parseInt(grade) <= 6
  })
  const hasCommercialCredit = commercialSubjects.some(s => {
    const grade = grades[s]
    return grade && parseInt(grade) <= 6
  })
  const hasArtsCredit = artsSubjects.some(s => {
    const grade = grades[s]
    return grade && parseInt(grade) <= 6
  })

  // Priority: Science > Commercial > Arts
  if (hasScienceCredit) return 'science'
  if (hasCommercialCredit) return 'commercial'
  if (hasArtsCredit) return 'arts'
  return 'science' // Default fallback
}

interface StepIndicatorProps {
  currentStep: number
  steps: { label: string; href?: string }[]
}

function StepIndicator({ currentStep, steps }: StepIndicatorProps) {
  return (
    <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
      {steps.map((step, i) => (
        <div key={step.label} className="flex items-center gap-2 whitespace-nowrap">
          <div
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold',
              i < currentStep - 1
                ? 'bg-[var(--emerald)] text-[var(--bg)]'
                : i === currentStep - 1
                ? 'bg-gradient-brand text-[var(--bg)]'
                : 'bg-[var(--bg-3)] text-[var(--text-3)]'
            )}
          >
            {i < currentStep - 1 ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
          </div>
          <span
            className={cn(
              'hidden sm:block text-sm font-medium',
              i === currentStep - 1 ? 'text-[var(--text)]' : 'text-[var(--text-3)]'
            )}
          >
            {step.label}
          </span>
          {i < steps.length - 1 && (
            <div
              className={cn(
                'hidden sm:block h-0.5 w-12',
                i < currentStep - 1 ? 'bg-[var(--emerald)]' : 'bg-[var(--border)]'
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function SubjectRow({
  subject,
  grade,
  onChange,
  error,
  required,
}: {
  subject: SubjectConfig
  grade: GradeValue | undefined
  onChange: (key: string, value: GradeValue) => void
  error?: string
  required?: boolean
}) {
  const isValid = grade && parseInt(grade) <= 6
  const hasGrade = !!grade

  return (
    <div className="w-full sm:w-1/2 lg:w-1/3">
      <Select
        label={cn(subject.label, required && ' *')}
        value={grade}
        onChange={(e) => onChange(subject.key, e.target.value as GradeValue)}
        options={[
          { value: '', label: 'Select grade', disabled: true },
          ...GRADE_OPTIONS,
        ]}
        placeholder="Select grade"
        error={error}
        className={cn(
          'transition-colors',
          hasGrade && isValid && 'border-[var(--emerald)]',
          hasGrade && !isValid && 'border-[var(--amber)]'
        )}
      />
      {hasGrade && !isValid && required && (
        <p className="mt-1.5 text-xs text-[var(--amber-ink)]">
          Need C6 or better for this course
        </p>
      )}
    </div>
  )
}

export function WAECEntryPage() {
  const navigate = useNavigate()
  const [grades, setGrades] = useState<WAECGrades>({})
  const [showAllSubjects, setShowAllSubjects] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  const [touched, setTouched] = useState<Set<string>>(new Set())

  const detectedTrack = useMemo(() => detectTrack(grades), [grades])

  const allSubjects = showAllSubjects ? ALL_SUBJECTS : CORE_SUBJECTS

  const handleGradeChange = (key: string, value: GradeValue) => {
    setGrades(prev => ({ ...prev, [key]: value }))
    setTouched(prev => new Set(prev).add(key))

    // Clear error when user selects a grade
    if (errors[key]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const validateForm = () => {
    const newErrors: Partial<Record<string, string>> = {}

    // English and Mathematics are required
    if (!grades.English) {
      newErrors.English = 'English Language is required'
    } else if (parseInt(grades.English) > 6) {
      newErrors.English = 'Need C6 or better in English Language'
    }

    if (!grades.Mathematics) {
      newErrors.Mathematics = 'Mathematics is required'
    } else if (parseInt(grades.Mathematics) > 6) {
      newErrors.Mathematics = 'Need C6 or better in Mathematics'
    }

    setErrors(newErrors)
    setTouched(prev => new Set([...prev, 'English', 'Mathematics']))

    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateForm()) {
      // Store grades in sessionStorage for next page
      sessionStorage.setItem('waecGrades', JSON.stringify(grades))
      sessionStorage.setItem('detectedTrack', detectedTrack)
      navigate('/preferences')
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Step indicator */}
      <StepIndicator
        currentStep={1}
        steps={[
          { label: 'WAEC Grades' },
          { label: 'Preferences' },
          { label: 'Results' },
        ]}
      />

      {/* Progress summary */}
      <div className="mb-6 p-4 bg-[var(--bg-2)] border border-[var(--border)] rounded-[var(--radius)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-[var(--text-2)]">
              <strong className="text-[var(--text)]">{Object.keys(grades).length}</strong> subjects filled
            </span>
            <span className="text-[var(--text-2)]">
              <strong className="text-[var(--text)]">{CORE_SUBJECTS.filter(s => grades[s.key]).length}/5</strong> core subjects
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={detectedTrack}>
              {trackIcons[detectedTrack]} {trackLabels[detectedTrack]}
            </Badge>
            <span className="text-xs text-[var(--text-3)]">Auto-detected</span>
          </div>
        </div>
      </div>

      {/* Subject grid */}
      <div className="mb-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text)]">
            Enter Your WAEC Grades
          </h2>
          {!showAllSubjects && ADDITIONAL_SUBJECTS.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllSubjects(true)}
              className="gap-1.5"
            >
              <Sparkles className="h-4 w-4" />
              Add more subjects ({ADDITIONAL_SUBJECTS.length})
            </Button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allSubjects.map((subject) => (
            <SubjectRow
              key={subject.key}
              subject={subject}
              grade={grades[subject.key]}
              onChange={handleGradeChange}
              error={touched.has(subject.key) ? errors[subject.key] : undefined}
              required={subject.required}
            />
          ))}
        </div>
      </div>

      {/* Help text */}
      <div className="mb-6 p-4 bg-[var(--bg-3)] border border-[var(--border)] rounded-[var(--radius)]">
        <h3 className="mb-2 text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4" />
          Grade Requirements
        </h3>
        <ul className="text-sm text-[var(--text-2)] space-y-1">
          <li>• <strong>A1–C6</strong> = Credit pass (needed for university admission)</li>
          <li>• <strong>D7–E8</strong> = Pass (may limit course options)</li>
          <li>• <strong>F9</strong> = Fail</li>
          <li>• English &amp; Mathematics <strong>must be C6 or better</strong> for all courses</li>
        </ul>
      </div>

      {/* Navigation */}
      <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
        <Button variant="secondary" onClick={() => navigate('/')}>
          ← Back
        </Button>
        <Button size="lg" onClick={handleNext} className="gap-2">
          Continue
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}