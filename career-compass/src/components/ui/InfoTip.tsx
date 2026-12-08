import { useEffect, useId, useRef, useState } from 'react'
import { HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InfoTipProps {
  /** The help text shown in the tooltip. */
  text: string
  /** Accessible name for the trigger button. */
  label?: string
  className?: string
}

/**
 * A question-mark icon that reveals a short help text.
 * Opens on hover or focus, toggles on click (touch-friendly),
 * closes on Escape or when tapping outside.
 */
export function InfoTip({ text, label = 'More information', className }: InfoTipProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const wrapperRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <span
      ref={wrapperRef}
      className={cn('relative inline-flex items-center', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="inline-flex cursor-help items-center justify-center rounded-full text-[var(--text-3)] transition-colors hover:text-[var(--emerald)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--emerald)]"
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && (
        <span
          role="tooltip"
          id={id}
          className="absolute left-1/2 top-full z-50 mt-2 w-60 -translate-x-1/2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-2)] p-2.5 text-left text-xs font-normal leading-relaxed text-[var(--text-2)] shadow-[var(--shadow)]"
        >
          {text}
        </span>
      )}
    </span>
  )
}
