import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Header } from './Header'
import { Footer } from './Footer'

interface PageContainerProps {
  children: ReactNode
  className?: string
  headerProps?: {
    showThemeToggle?: boolean
    showBackLink?: boolean
    backHref?: string
  }
}

export function PageContainer({ children, className, headerProps }: PageContainerProps) {
  return (
    <div className={cn('min-h-screen flex flex-col', className)}>
      <Header {...headerProps} />
      <main className="flex-1 w-full">
        <div className="max-w-[var(--page-max)] mx-auto px-[var(--gutter)] py-8 sm:py-12">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}