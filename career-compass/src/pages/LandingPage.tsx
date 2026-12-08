import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Chip'
import { Check, ArrowRight, Shield, Zap, Users, BookOpen } from 'lucide-react'

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-12 sm:py-20">
        {/* Trust badge */}
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="relative flex h-8 items-center">
            <span className="absolute inset-0 bg-gradient-brand rounded-full opacity-20 blur" />
            <Badge variant="match" className="gap-1.5">
              <Check className="h-3 w-3" />
              Independent Research · November 2026
            </Badge>
          </span>
        </div>

        {/* Main headline */}
        <h1 className="mb-6 text-center">
          <span className="block text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text)] leading-[1.1]">
            The Nigerian Career Compass
          </span>
          <span className="block text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-gradient-brand">
            Find Your Course in 60 Seconds
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mb-10 max-w-2xl text-lg sm:text-xl text-[var(--text-2)] leading-relaxed">
          Enter your WAEC results. Get matched to university courses you can actually get into —
          with catchment/ELDS-aware tiering (Match, Reach, Safety).
        </p>

        {/* Primary CTA */}
        <div className="mb-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" className="w-full sm:w-auto gap-2" onClick={() => window.location.href = '/enter-grades'}>
            <Zap className="h-5 w-5" />
            Start Free Check
          </Button>
          <Button variant="secondary" size="lg" className="w-full sm:w-auto" onClick={() => window.location.href = '#how-it-works'}>
            How It Works
          </Button>
        </div>

        {/* Trust signals */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-sm text-[var(--text-3)]">
          <div className="flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-[var(--emerald-ink)]" />
            <span>Based on official JAMB &amp; WAEC data</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-[var(--cyan-ink)]" />
            <span>170+ universities covered</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-[var(--amber-ink)]" />
            <span>Free, no login required</span>
          </div>
        </div>
      </section>

      {/* Features / How it works */}
      <section id="how-it-works" className="py-16 sm:py-24 bg-[var(--bg-2)]/50 border-y border-[var(--border)]">
        <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)]">
          <header className="text-center mb-16">
            <h2 className="mb-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)]">
              How it works
            </h2>
            <p className="mx-auto max-w-2xl text-[var(--text-2)]">
              Three simple steps from results to recommendations
            </p>
          </header>

          <div className="grid gap-8 sm:grid-cols-3">
            {/* Step 1 */}
            <article className="relative flex flex-col items-center text-center p-6">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand text-[var(--bg)] text-2xl font-extrabold">
                1
              </div>
              <h3 className="mb-2 text-xl font-bold text-[var(--text)]">Enter Your WAEC Grades</h3>
              <p className="text-[var(--text-2)]">
                Select your 9 subjects and grades (A1–F9). We auto-detect your track — Science, Commercial, or Arts.
              </p>
            </article>

            {/* Step 2 */}
            <article className="relative flex flex-col items-center text-center p-6">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand text-[var(--bg)] text-2xl font-extrabold">
                2
              </div>
              <h3 className="mb-2 text-xl font-bold text-[var(--text)]">Set Preferences</h3>
              <p className="text-[var(--text-2)]">
                Pick your universities, state of origin (for catchment &amp; ELDS quota advantages), and optional JAMB score.
              </p>
            </article>

            {/* Step 3 */}
            <article className="relative flex flex-col items-center text-center p-6">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand text-[var(--bg)] text-2xl font-extrabold">
                3
              </div>
              <h3 className="mb-2 text-xl font-bold text-[var(--text)]">Get Tiered Results</h3>
              <p className="text-[var(--text-2)]">
                <strong>Match</strong> (likely to get in) • <strong>Reach</strong> (stretch goal) • <strong>Safety</strong> (safe bet). Each course shows plain-English explanations and salary pathways.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* What makes us different */}
      <section className="py-16 sm:py-24">
        <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)]">
          <header className="text-center mb-16">
            <h2 className="mb-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)]">
              Why Career Compass?
            </h2>
            <p className="mx-auto max-w-2xl text-[var(--text-2)]">
              The only tool built for the Nigerian admission system — not a generic career test.
            </p>
          </header>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <BookOpen className="h-6 w-6" />,
                title: 'WAEC-Based Eligibility',
                desc: 'Hard-filter courses by your actual O\'level grades. No guessing — if you need Physics C6 and have D7, we tell you.',
              },
              {
                icon: <Shield className="h-6 w-6" />,
                title: 'Catchment &amp; ELDS Aware',
                desc: 'Federal quota system (45% Merit / 35% Catchment / 20% ELDS) baked into every tier calculation.',
              },
              {
                icon: <Zap className="h-6 w-6" />,
                title: 'JAMB Score Tiering',
                desc: 'Match (≥30 above cut-off), Reach (within 10), Safety (30+ below). Predicted cut-offs with confidence intervals.',
              },
              {
                icon: <Users className="h-6 w-6" />,
                title: 'Career Pathways, Not Just Courses',
                desc: 'Each course shows entry → mid → senior salary bands, professional bodies (ICAN, COREN, NMA, NBA), and alumni trajectories.',
              },
            ].map((item, i) => (
              <article key={i} className="p-6 bg-[var(--bg-2)] border border-[var(--border)] rounded-[var(--radius)] hover:border-[var(--emerald)] transition-colors">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-[var(--bg)]">
                  {item.icon}
                </div>
                <h3 className="mb-2 text-lg font-bold text-[var(--text)]">{item.title}</h3>
                <p className="text-[var(--text-2)]">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24 bg-[var(--bg-2)]/50 border-y border-[var(--border)]">
        <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)] text-center">
          <h2 className="mb-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)]">
            Ready to find your course?
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-[var(--text-2)]">
            No account needed. No payment. Just your results and 60 seconds.
          </p>
          <Button size="lg" className="gap-2" onClick={() => window.location.href = '/enter-grades'}>
            <ArrowRight className="h-5 w-5" />
            Start Free Check
          </Button>
        </div>
      </section>
    </div>
  )
}