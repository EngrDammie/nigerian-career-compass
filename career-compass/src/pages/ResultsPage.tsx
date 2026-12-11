import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Chip'
import { ScoreRing } from '@/components/ui/ScoreRing'
import { cn } from '@/lib/utils'
import { ChevronLeft, Download, Share2, ExternalLink, BookOpen, Briefcase, TrendingUp, MapPin, GraduationCap, MessageCircle, Link2 } from 'lucide-react'
import type { Course, MatchedCourse, UserProfile } from '@/types'
import { matchCourses } from '@/lib/matching'
import { fetchCourses } from '@/lib/supabase/queries'
import { buildShareUrl, buildWhatsAppUrl, decodeProfile } from '@/lib/share/profile-link'

export function ResultsPage() {
  const navigate = useNavigate()
  const [activeTier, setActiveTier] = useState<'match' | 'reach' | 'safety'>('match')
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Load profile from sessionStorage
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [catalog, setCatalog] = useState<Course[]>([])
  const [matchedCourses, setMatchedCourses] = useState<MatchedCourse[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // A shared link carries the whole profile in the URL hash.
    const linkedProfile = decodeProfile(window.location.hash)

    let userProfile: UserProfile | null = linkedProfile

    if (!userProfile) {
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

      userProfile = {
        waecGrades,
        track: (savedTrack as UserProfile['track']) || 'science',
        jambScore: prefs.jambScore ?? null,
        preferredUniversities: prefs.universities,
        stateOfOrigin: prefs.stateOfOrigin,
        isELDS: prefs.isELDS,
        preferredCourses: prefs.preferredCourses,
      }
    }

    const currentProfile = userProfile
    setProfile(currentProfile)

    // Load the course catalogue (Supabase when configured, mock data otherwise)
    // then run the matching engine (see src/lib/matching).
    let cancelled = false
    fetchCourses().then((courses) => {
      if (cancelled) return
      const matched = matchCourses(courses, currentProfile)
      setCatalog(courses)
      setMatchedCourses(matched)

      // Open on the first tier that actually has results, so an empty
      // "Match" tab never greets the user when everything is, say, Safety.
      const firstNonEmpty = (['match', 'reach', 'safety'] as const).find((tier) =>
        matched.some((c) => c.tier === tier)
      )
      if (firstNonEmpty) setActiveTier(firstNonEmpty)

      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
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

  const handleDownload = async () => {
    if (!profile) return
    try {
      // Load the PDF library on demand so it never weighs down the first page load.
      const { exportResultsPdf } = await import('@/lib/pdf/export')
      exportResultsPdf(profile, matchedCourses)
      showToast('PDF downloaded!', 'success')
    } catch {
      showToast('Could not create the PDF. Please try again.', 'error')
    }
  }

  const handleShare = async () => {
    if (!profile) return
    const url = buildShareUrl(profile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Career Compass Results',
          text: `Found ${matchedCourses.length} course matches`,
          url,
        })
        showToast('Shared successfully!', 'success')
      } catch {}
    } else {
      await navigator.clipboard.writeText(url)
      showToast('Link copied to clipboard!', 'success')
    }
  }

  const handleWhatsApp = () => {
    if (!profile) return
    window.open(buildWhatsAppUrl(profile, matchedCourses.length), '_blank', 'noopener')
  }

  const handleCopyLink = async () => {
    if (!profile) return
    try {
      await navigator.clipboard.writeText(buildShareUrl(profile))
      showToast('Link copied! Anyone with it can see your matches.', 'success')
    } catch {
      showToast('Could not copy the link.', 'error')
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
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleDownload} className="gap-1.5">
            <Download className="h-4 w-4" />
            PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={handleWhatsApp} className="gap-1.5">
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
          <Button variant="secondary" size="sm" onClick={handleCopyLink} className="gap-1.5">
            <Link2 className="h-4 w-4" />
            Copy Link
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
              catalog={catalog}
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
  catalog,
}: {
  course: MatchedCourse
  index: number
  isExpanded: boolean
  onToggle: () => void
  profile: UserProfile
  onDownload: () => void
  catalog: Course[]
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
      <div
        className="p-4 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--emerald)]"
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle()
          }
        }}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
      >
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
              {course.accreditationStatus === 'unknown' ? (
                <Badge variant="safety" className="text-xs whitespace-nowrap">
                  ℹ️ Accreditation not verified
                </Badge>
              ) : course.accreditationStatus !== 'full' ? (
                <Badge variant="reach" className="text-xs whitespace-nowrap">
                  ⚠️ {course.accreditationStatus} accreditation
                </Badge>
              ) : null}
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
                  {course.predictedCutoff.merit != null ? (
                    <>
                      <div className="text-2xl font-extrabold text-[var(--text)]">{course.predictedCutoff.merit}</div>
                      <div className="text-xs text-[var(--text-3)]">Confidence: {Math.round(course.predictedCutoff.confidence * 100)}%</div>
                    </>
                  ) : (
                    <>
                      <div className="text-lg font-bold text-[var(--text-2)]">Not yet published</div>
                      <div className="text-xs text-[var(--text-3)]">The university has not released a cut-off for this course yet. Your match is based on requirements only.</div>
                    </>
                  )}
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
                      {course.predictedCutoff.merit != null ? course.predictedCutoff.merit - 20 : 'Pending'}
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
                      {course.predictedCutoff.merit != null ? course.predictedCutoff.merit - 30 : 'Pending'}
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
                    const related = catalog.find(c => c.id === relatedId)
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