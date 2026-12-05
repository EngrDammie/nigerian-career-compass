import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'emerald' | 'cyan' | 'amber' | 'rose'
  size?: 'sm' | 'md'
  removable?: boolean
  onRemove?: () => void
}

export const Chip = forwardRef<HTMLSpanElement, ChipProps>(
  ({ className, variant = 'default', size = 'md', removable, onRemove, children, ...props }, ref) => {
    const variants = {
      default: 'bg-[var(--bg-3)] border-[var(--border-w)] border-[var(--border)] text-[var(--text-3)]',
      emerald: 'bg-[color-mix(in_srgb,_var(--emerald)_12%,_transparent)] border-[var(--border-w)] border-[color-mix(in_srgb,_var(--emerald)_32%,_transparent)] text-[var(--emerald-ink)]',
      cyan: 'bg-[color-mix(in_srgb,_var(--cyan)_12%,_transparent)] border-[var(--border-w)] border-[color-mix(in_srgb,_var(--cyan)_32%,_transparent)] text-[var(--cyan-ink)]',
      amber: 'bg-[color-mix(in_srgb,_var(--amber)_12%,_transparent)] border-[var(--border-w)] border-[color-mix(in_srgb,_var(--amber)_34%,_transparent)] text-[var(--amber-ink)]',
      rose: 'bg-[color-mix(in_srgb,_var(--rose)_12%,_transparent)] border-[var(--border-w)] border-[color-mix(in_srgb,_var(--rose)_32%,_transparent)] text-[var(--rose-ink)]',
    }

    const sizes = {
      sm: 'px-2.5 py-1 text-xs',
      md: 'px-3 py-1.5 text-sm',
    }

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 font-semibold rounded-[var(--radius-chip)]',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
        {removable && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="ml-1 p-0.5 rounded hover:bg-black/10 hover:text-[var(--text)] transition-colors"
            aria-label="Remove"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </span>
    )
  }
)

Chip.displayName = 'Chip'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'match' | 'reach' | 'safety' | 'science' | 'commercial' | 'arts'
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'match', children, ...props }, ref) => {
    const variants = {
      match: 'bg-[var(--tier-match-bg)] border-[var(--border-w)] border-[var(--tier-match)] text-[var(--tier-match-ink)]',
      reach: 'bg-[var(--tier-reach-bg)] border-[var(--border-w)] border-[var(--tier-reach)] text-[var(--tier-reach-ink)]',
      safety: 'bg-[var(--tier-safety-bg)] border-[var(--border-w)] border-[var(--tier-safety)] text-[var(--tier-safety-ink)]',
      science: 'bg-[color-mix(in_srgb,_var(--track-science)_18%,_transparent)] border-[var(--border-w)] border-[color-mix(in_srgb,_var(--track-science)_35%,_transparent)] text-[var(--track-science-ink)]',
      commercial: 'bg-[color-mix(in_srgb,_var(--track-commercial)_18%,_transparent)] border-[var(--border-w)] border-[color-mix(in_srgb,_var(--track-commercial)_35%,_transparent)] text-[var(--track-commercial-ink)]',
      arts: 'bg-[color-mix(in_srgb,_var(--track-arts)_18%,_transparent)] border-[var(--border-w)] border-[color-mix(in_srgb,_var(--track-arts)_35%,_transparent)] text-[var(--track-arts-ink)]',
    }

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider rounded-[var(--radius-chip)] border-[var(--border-w)] px-2.5 py-1',
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'