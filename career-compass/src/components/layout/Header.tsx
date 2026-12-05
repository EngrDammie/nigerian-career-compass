import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

interface HeaderProps {
  showThemeToggle?: boolean
  showBackLink?: boolean
  backHref?: string
}

export function Header({ showThemeToggle = true, showBackLink = false, backHref = '/' }: HeaderProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('theme') as 'dark' | 'light' | null
    const initialTheme = saved || 'dark'
    setTheme(initialTheme)
    document.documentElement.setAttribute('data-theme', initialTheme)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('theme', next)
    document.documentElement.setAttribute('data-theme', next)
  }

  if (!mounted) {
    return (
      <header className="h-16 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md sticky top-0 z-50" />
    )
  }

  return (
    <header className={cn(
      'border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-[12px] sticky top-0 z-50',
      'h-16 sm:h-20'
    )}>
      <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)] h-full flex items-center gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center justify-center p-1.5 rounded-lg
            bg-[color-mix(in_srgb,_var(--bg-2)_92%,_transparent)]
            border-[var(--border-w)] border-[color-mix(in_srgb,_var(--emerald)_35%,_transparent)]
            shadow-[0_6px_18px_-8px_rgba(16,185,129,.4)]">
            <svg width="40" height="30" viewBox="0 0 160 120" fill="none" aria-label="Dammie Optimus Monogram">
              <defs>
                <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
              </defs>
              <g stroke="url(#headerGrad)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 30 25 L 30 95" />
                <path d="M 30 25 L 60 25 A 35 35 0 0 1 60 95 L 30 95" />
                <circle cx="100" cy="60" r="35" />
              </g>
              <circle cx="100" cy="60" r="10" fill="url(#headerGrad)" />
            </svg>
          </div>
          <div className="hidden sm:block">
            <div className="font-extrabold text-[var(--text)] tracking-tight text-sm sm:text-base">
              Career Compass
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--cyan-ink)]">
              Nigeria
            </div>
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {showBackLink && (
            <a
              href={backHref}
              className={cn(
                'inline-flex items-center justify-center gap-2 font-semibold',
                'rounded-[var(--radius-control)] transition-all duration-150 ease-out',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--emerald-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]',
                'px-3 py-1.5 text-sm',
                'bg-[var(--bg-2)] text-[var(--text-2)] border-[var(--border-w)] border-[var(--border-soft)]',
                'hover:border-[var(--emerald)] hover:text-[var(--text)] hover:bg-[var(--bg-3)]'
              )}
            >
              ← Back
            </a>
          )}
          {showThemeToggle && (
            <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
              <span className="flex items-center gap-1.5">
                {theme === 'dark' ? '◐' : '☀'}
                <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </span>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}