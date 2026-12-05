import { cn } from '@/lib/utils'

interface FooterProps {
  className?: string
}

export function Footer({ className }: FooterProps) {
  return (
    <footer className={cn(
      'border-t border-[var(--border)] mt-14 py-8',
      className
    )}>
      <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-3)]">
            <strong className="text-[var(--text-2)]">Nigerian Career Compass</strong> —
            Data-driven career guidance for Nigerian school leavers.
          </p>
          <div className="flex items-center gap-4 text-sm text-[var(--text-3)]">
            <a href="https://github.com/EngrDammie/nigerian-career-compass" target="_blank" rel="noopener" className="hover:text-[var(--cyan-ink)]">
              GitHub
            </a>
            <a href="https://dammieoptimus.com" target="_blank" rel="noopener" className="hover:text-[var(--cyan-ink)]">
              Dammie Optimus
            </a>
            <span>Built with the Dammie Optimus Design System</span>
          </div>
        </div>
      </div>
    </footer>
  )
}