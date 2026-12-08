import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Chip'
import { cn } from '@/lib/utils'
import { InfoTip } from '@/components/ui/InfoTip'
import { ChevronLeft, ChevronRight, MapPin, GraduationCap, Info } from 'lucide-react'

interface University {
  id: string
  name: string
  type: 'federal' | 'state' | 'private'
  state: string
  catchmentStates: string[]
}

const UNIVERSITIES: University[] = [
  // Federal universities (top ones)
  { id: 'UNILAG', name: 'University of Lagos', type: 'federal', state: 'Lagos', catchmentStates: ['Lagos', 'Ogun'] },
  { id: 'UI', name: 'University of Ibadan', type: 'federal', state: 'Oyo', catchmentStates: ['Oyo', 'Osun', 'Ogun', 'Kwara'] },
  { id: 'OAU', name: 'Obafemi Awolowo University', type: 'federal', state: 'Osun', catchmentStates: ['Osun', 'Oyo', 'Ondo', 'Ekiti'] },
  { id: 'UNIBEN', name: 'University of Benin', type: 'federal', state: 'Edo', catchmentStates: ['Edo', 'Delta', 'Ondo'] },
  { id: 'UNN', name: 'University of Nigeria, Nsukka', type: 'federal', state: 'Enugu', catchmentStates: ['Enugu', 'Anambra', 'Ebonyi', 'Abia', 'Imo'] },
  { id: 'ABU', name: 'Ahmadu Bello University', type: 'federal', state: 'Kaduna', catchmentStates: ['Kaduna', 'Kano', 'Katsina', 'Jigawa', 'Zamfara', 'Sokoto', 'Kebbi'] },
  { id: 'UNILORIN', name: 'University of Ilorin', type: 'federal', state: 'Kwara', catchmentStates: ['Kwara', 'Niger', 'Kogi'] },
  { id: 'FUTA', name: 'Federal University of Technology, Akure', type: 'federal', state: 'Ondo', catchmentStates: ['Ondo', 'Ekiti', 'Osun'] },
  { id: 'FUTO', name: 'Federal University of Technology, Owerri', type: 'federal', state: 'Imo', catchmentStates: ['Imo', 'Abia', 'Anambra'] },
  { id: 'BUK', name: 'Bayero University Kano', type: 'federal', state: 'Kano', catchmentStates: ['Kano', 'Jigawa', 'Katsina'] },
  { id: 'UNICAL', name: 'University of Calabar', type: 'federal', state: 'Cross River', catchmentStates: ['Cross River', 'Akwa Ibom'] },
  { id: 'UNIPORT', name: 'University of Port Harcourt', type: 'federal', state: 'Rivers', catchmentStates: ['Rivers', 'Bayelsa'] },
  { id: 'LASU', name: 'Lagos State University', type: 'state', state: 'Lagos', catchmentStates: ['Lagos'] },
  { id: 'OOU', name: 'Olabisi Onabanjo University', type: 'state', state: 'Ogun', catchmentStates: ['Ogun'] },
  { id: 'EKSU', name: 'Ekiti State University', type: 'state', state: 'Ekiti', catchmentStates: ['Ekiti'] },
  { id: 'AAU', name: 'Ambrose Alli University', type: 'state', state: 'Edo', catchmentStates: ['Edo'] },
  { id: 'DELSU', name: 'Delta State University', type: 'state', state: 'Delta', catchmentStates: ['Delta'] },
  { id: 'Babcock', name: 'Babcock University', type: 'private', state: 'Ogun', catchmentStates: [] },
  { id: 'Covenant', name: 'Covenant University', type: 'private', state: 'Ogun', catchmentStates: [] },
  { id: 'Afe', name: 'Afe Babalola University', type: 'private', state: 'Ekiti', catchmentStates: [] },
]

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
  'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
  'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
]

const ELDS_STATES = [
  'Adamawa', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Ebonyi',
  'Gombe', 'Jigawa', 'Kebbi', 'Kogi', 'Kwara', 'Niger', 'Plateau', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
]

export function PreferencesPage() {
  const navigate = useNavigate()
  const [selectedUniversities, setSelectedUniversities] = useState<string[]>([])
  const [stateOfOrigin, setStateOfOrigin] = useState<string>('')
  const [jambScore, setJambScore] = useState<string>('')
  const [preferredCourses, setPreferredCourses] = useState<string>('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showELDSInfo, setShowELDSInfo] = useState(false)

  // Load saved grades from sessionStorage
  useEffect(() => {
    const savedGrades = sessionStorage.getItem('waecGrades')
    if (!savedGrades) {
      navigate('/enter-grades')
    }
  }, [navigate])

  const savedGrades = JSON.parse(sessionStorage.getItem('waecGrades') || '{}')
  const detectedTrack = sessionStorage.getItem('detectedTrack') as 'science' | 'commercial' | 'arts'

  const isELDSState = stateOfOrigin && ELDS_STATES.includes(stateOfOrigin)
  const isCatchmentState = stateOfOrigin && UNIVERSITIES.some(u => u.catchmentStates.includes(stateOfOrigin))

  const handleUniversityToggle = (id: string) => {
    setSelectedUniversities(prev =>
      prev.includes(id) ? prev.filter(u => u !== id) : [...prev, id]
    )
  }

  const handleNext = () => {
    const newErrors: Record<string, string> = {}

    if (selectedUniversities.length === 0) {
      newErrors.universities = 'Please select at least one university'
    }
    if (!stateOfOrigin) {
      newErrors.state = 'Please select your state of origin'
    }
    if (jambScore && (parseInt(jambScore) < 100 || parseInt(jambScore) > 400)) {
      newErrors.jamb = 'JAMB score must be between 100 and 400'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length === 0) {
      sessionStorage.setItem('preferences', JSON.stringify({
        universities: selectedUniversities,
        stateOfOrigin,
        jambScore: jambScore || null,
        preferredCourses: preferredCourses.split(',').map(c => c.trim()).filter(Boolean),
        isELDS: isELDSState,
      }))
      navigate('/results')
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Step indicator */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--emerald)] text-[var(--bg)] text-sm font-bold">
            <ChevronLeft className="h-4 w-4" />
          </div>
          <span className="hidden sm:block text-sm text-[var(--text-3)]">WAEC Grades</span>
          <div className="hidden sm:block h-0.5 w-12 bg-[var(--emerald)]" />
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-brand text-[var(--bg)] text-sm font-bold">
            2
          </div>
          <span className="hidden sm:block text-sm font-medium text-[var(--text)]">Preferences</span>
          <div className="hidden sm:block h-0.5 w-12 bg-[var(--border)]" />
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-3)] text-[var(--text-3)] text-sm font-bold">
            3
          </div>
          <span className="hidden sm:block text-sm text-[var(--text-3)]">Results</span>
        </div>
      </div>

      {/* Page title */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)] mb-2">
          Tell Us Your Preferences
        </h1>
        <p className="text-[var(--text-2)]">
          This helps us match you with the right courses and universities based on where you're from and what you want to study.
        </p>
      </div>

      {/* Track summary */}
      <div className="mb-8 p-4 bg-[var(--bg-2)] border border-[var(--border)] rounded-[var(--radius)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-sm">
            <Badge variant={detectedTrack || 'science'}>
              {detectedTrack === 'science' ? '🔬' : detectedTrack === 'commercial' ? '💼' : '⚖️'} {detectedTrack?.charAt(0).toUpperCase() + detectedTrack?.slice(1)}
            </Badge>
            <span className="text-[var(--text-2)]">
              {Object.keys(savedGrades).length} WAEC subjects entered
            </span>
          </div>
          <div className="text-xs text-[var(--text-3)] bg-[var(--bg-3)] px-2 py-1 rounded">
            Track auto-detected from your grades
          </div>
        </div>
      </div>

      {/* University selection */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <label className="text-sm font-semibold text-[var(--text-2)]">
            Preferred Universities <span className="text-[var(--rose)]">*</span>
          </label>
          <InfoTip
            text="Tick every university you'd consider. We only show courses from the ones you pick, so more choices = more matches."
            label="About preferred universities"
          />
        </div>
        <p className="text-xs text-[var(--text-3)] mb-3">
          Select all the universities you would like to attend. We will only show you courses from your chosen universities.
        </p>
        {errors.universities && (
          <p className="mb-3 text-sm text-[var(--rose-ink)]" role="alert">
            {errors.universities}
          </p>
        )}
        <div className="max-h-64 overflow-y-auto border border-[var(--border)] rounded-[var(--radius)] bg-[var(--bg-2)] p-3 space-y-2">
          {UNIVERSITIES.map((uni) => {
            const uniTypeLabels: Record<string, string> = {
              federal: 'Federal (government-owned, usually lower fees)',
              state: 'State (owned by a state government)',
              private: 'Private (owned by individuals/organisations, usually higher fees)',
            }
            return (
              <label
                key={uni.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-[var(--radius-control)] cursor-pointer transition-colors border border-transparent',
                  selectedUniversities.includes(uni.id)
                    ? 'bg-[color-mix(in_srgb,_var(--emerald)_10%,_transparent)] border border-[var(--emerald)]'
                    : 'hover:bg-[var(--bg-3)] hover:border-[var(--border-soft)]'
                )}
              >
                <input
                  type="checkbox"
                  checked={selectedUniversities.includes(uni.id)}
                  onChange={() => handleUniversityToggle(uni.id)}
                  className="h-4 w-4 accent-[var(--emerald)]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[var(--text)] truncate">{uni.name}</span>
                    <Badge
                      variant={uni.type === 'federal' ? 'science' : uni.type === 'state' ? 'commercial' : 'arts'}
                      className="text-xs"
                    >
                      {uni.type.charAt(0).toUpperCase() + uni.type.slice(1)}
                    </Badge>
                  </div>
                  <div className="text-xs text-[var(--text-3)] flex items-center gap-1">
                    <GraduationCap className="h-3 w-3" />
                    <span>{uni.state}</span>
                    {uni.catchmentStates.length > 0 && (
                      <>
                        <span>·</span>
                        <MapPin className="h-3 w-3" />
                        <span>Catchment: {uni.catchmentStates.join(', ')}</span>
                      </>
                    )}
                  </div>
                  <p className="text-[var(--text-3)] text-xs mt-1">
                    {uniTypeLabels[uni.type]}
                  </p>
                </div>
              </label>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-[var(--text-3)]">
          Tip: Selecting more universities gives you more course options to choose from.
        </p>
      </div>

      {/* State of origin */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <label className="text-sm font-semibold text-[var(--text-2)]">
            State of Origin <span className="text-[var(--rose)]">*</span>
          </label>
          <InfoTip
            text="Where your family is from. It decides whether you qualify for catchment (35% quota) or ELDS (20% quota) admission advantages."
            label="About state of origin"
          />
        </div>
        <p className="text-xs text-[var(--text-3)] mb-3">
          This is the state you are originally from (where your family is from), not necessarily where you live now.
        </p>
        {errors.state && (
          <p className="mb-3 text-sm text-[var(--rose-ink)]" role="alert">
            {errors.state}
          </p>
        )}
        <Select
          label={<>State of Origin <span className="text-[var(--rose)]">*</span></>}
          value={stateOfOrigin}
          onChange={(e) => setStateOfOrigin(e.target.value)}
          placeholder="Select your state"
          options={NIGERIAN_STATES.map(s => ({ value: s, label: s }))}
          error={errors.state}
          helperText={
            stateOfOrigin === ''
              ? 'Choose your state to see if you get catchment or ELDS advantages'
              : isELDSState
              ? '✓ ELDS state — you may get lower cut-off marks (20% quota)'
              : isCatchmentState
              ? '✓ Catchment state — you get a 35% quota advantage at some universities'
              : 'No special quota advantage, but you can still apply to all universities'
          }
        />
        {stateOfOrigin && (
          <div className="mt-3 p-3 bg-[var(--bg-2)] border border-[var(--border)] rounded-[var(--radius-control)]">
            <div className="flex items-start gap-2 mb-2">
              <Info className="h-4 w-4 text-[var(--cyan-ink)] mt-0.5" />
              <span className="text-sm text-[var(--text-2)]">
                <strong className="text-[var(--text)]">{stateOfOrigin}</strong>{' '}
                {isELDSState
                  ? 'is an Educationally Less Developed State (ELDS).'
                  : 'is not an ELDS state.'}
              </span>
            </div>
            {isELDSState && (
              <p className="text-sm text-[var(--emerald-ink)]">
                ELDS states get special consideration — universities reserve some spaces with lower cut-off marks for students from these states.
              </p>
            )}
            {isCatchmentState && !isELDSState && (
              <p className="text-sm text-[var(--cyan-ink)]">
                You are from a catchment state for some universities — this means you have a better chance of admission there (35% of spaces are reserved for catchment students).
              </p>
            )}
          </div>
        )}
      </div>

      {/* ELDS information section */}
      <div className="mb-8 p-4 bg-[color-mix(in_srgb,_var(--emerald)_8%,_transparent)] border border-[var(--emerald)]/30 rounded-[var(--radius)]">
        <div className="flex items-start gap-3 mb-3">
          <Info className="h-5 w-5 text-[var(--emerald-ink)] shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">What is ELDS?</h3>
            <p className="text-xs text-[var(--text-2)] mt-1">
              ELDS stands for <strong>Educationally Less Developed States</strong>. These are states in Nigeria that the government identifies as having fewer educational opportunities. Students from ELDS states get special admission advantages — universities reserve a portion of spaces with lower cut-off marks just for them.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowELDSInfo(!showELDSInfo)}
          className="text-xs text-[var(--emerald)] underline underline-offset-4 hover:text-[var(--emerald-ink)] transition-colors"
        >
          {showELDSInfo ? 'Hide details' : 'See which states qualify for ELDS'}
        </button>
        {showELDSInfo && (
          <div className="mt-4 pt-4 border-t border-[var(--emerald)]/30">
            <p className="text-xs text-[var(--text-3)] mb-2">
              The following <strong>{ELDS_STATES.length}</strong> states are ELDS states:
            </p>
            <div className="flex flex-wrap gap-2">
              {ELDS_STATES.map(state => (
                <span
                  key={state}
                  className="px-2 py-1 text-xs bg-[var(--bg-3)] border border-[var(--border)] rounded-[var(--radius-chip)] text-[var(--text-2)]"
                >
                  {state}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs text-[var(--text-2)]">
              If your state is on this list, tick the "I am from an ELDS state" checkbox below so we can factor this into your course matches.
            </p>
          </div>
        )}
      </div>

      {/* ELDS checkbox */}
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="elds"
            checked={Boolean(isELDSState)}
            disabled={stateOfOrigin === ''}
            onChange={() => {}}
            className="h-4 w-4 accent-[var(--emerald)]"
          />
          <label htmlFor="elds" className="flex items-center gap-2 cursor-pointer text-sm">
            <span className="font-semibold text-[var(--text)]">
              I am from an ELDS state {stateOfOrigin && !isELDSState && ' (does not qualify)'}
            </span>
            <span className="text-[var(--text-2)]">
              {stateOfOrigin === ''
                ? '(select your state above first)'
                : isELDSState
                ? '✓ qualifies for ELDS advantage'
                : '✗ does not qualify'}
            </span>
          </label>
        </div>
        {stateOfOrigin && !isELDSState && (
          <p className="mt-1 text-xs text-[var(--text-3)]">
            Your state ({stateOfOrigin}) is not an ELDS state, so no ELDS quota advantage applies. You can still apply to all universities.
          </p>
        )}
        {stateOfOrigin === '' && (
          <p className="mt-1 text-xs text-[var(--text-3)]">
            Select your state of origin above to see if you qualify for ELDS.
          </p>
        )}
      </div>

      {/* JAMB Score (optional) */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <label className="text-sm font-semibold text-[var(--text-2)]">
            JAMB Score (Optional)
          </label>
          <InfoTip
            text="Your UTME score out of 400, printed on your JAMB result slip. It is the single biggest factor in Nigerian admissions, so enter it if you have it."
            label="About JAMB score"
          />
        </div>
        <p className="text-xs text-[var(--text-3)] mb-3">
          JAMB (Joint Admissions and Matriculation Board) is the entrance exam for Nigerian universities. Your score helps us predict which courses you're likely to get into. Leave this blank if you haven't taken JAMB yet.
        </p>
        <Input
          label="Your JAMB score (out of 400)"
          type="number"
          value={jambScore}
          onChange={(e) => setJambScore(e.target.value)}
          placeholder="e.g., 265"
          min={100}
          max={400}
          error={errors.jamb}
          helperText={errors.jamb || 'Enter your UTME score if you have one. Leave blank if not taken yet.'}
        />
      </div>

      {/* Preferred Courses */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <label className="text-sm font-semibold text-[var(--text-2)]">
            Preferred Courses (Optional)
          </label>
          <InfoTip
            text="Courses you're dreaming about. We boost similar courses to the top of your matches, so list as many as you like."
            label="About preferred courses"
          />
        </div>
        <p className="text-xs text-[var(--text-3)] mb-3">
          Type the courses you dream of studying, separated by commas. For example: Medicine, Nursing, Pharmacy, Computer Science, Law.
          This helps us prioritize showing you courses that match your interests.
        </p>
        <Input
          label="Courses you're interested in"
          value={preferredCourses}
          onChange={(e) => setPreferredCourses(e.target.value)}
          placeholder="e.g., Medicine, Nursing, Pharmacy"
          helperText="Comma-separated. This is optional — leave blank if you're not sure yet."
        />
      </div>

      {/* Navigation */}
      <div className="flex justify-between gap-3 pt-6 border-t border-[var(--border)]">
        <Button variant="secondary" onClick={() => navigate('/enter-grades')}>
          <ChevronLeft className="h-5 w-5" />
          Back
        </Button>
        <Button size="lg" onClick={handleNext} className="gap-2">
          Find My Courses
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}