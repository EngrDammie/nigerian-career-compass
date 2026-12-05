import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'warning' | 'info'
  onClose: () => void
  duration?: number
}

export function Toast({ message, type = 'info', onClose, duration = 5000 }: ToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onClose, 300)
    }, duration)
    return () => clearTimeout(timer)
  }, [onClose, duration])

  const types = {
    success: 'border-[var(--emerald)] bg-[color-mix(in_srgb,_var(--emerald)_10%,_transparent)]',
    error: 'border-[var(--rose)] bg-[color-mix(in_srgb,_var(--rose)_10%,_transparent)]',
    warning: 'border-[var(--amber)] bg-[color-mix(in_srgb,_var(--amber)_10%,_transparent)]',
    info: 'border-[var(--cyan)] bg-[color-mix(in_srgb,_var(--cyan)_10%,_transparent)]',
  }

  const icons = {
    success: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
    error: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
    warning: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    info: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  }

  if (!visible) return null

  return (
    <div
      className={cn(
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-80',
        'flex items-center gap-3 px-5 py-3 rounded-[var(--radius-control)]',
        'shadow-[var(--shadow)] border-[var(--border-w)]',
        'animate-slide-up',
        types[type]
      )}
      role="alert"
      aria-live="polite"
    >
      <span className="flex-shrink-0 text-[var(--text)]">{icons[type]}</span>
      <p className="text-sm font-medium text-[var(--text)]">{message}</p>
      <button
        onClick={onClose}
        className="ml-2 flex-shrink-0 p-1 rounded hover:bg-black/10 transition-colors"
        aria-label="Dismiss"
      >
        <X width="16" height="16" className="text-[var(--text-3)]" />
      </button>
    </div>
  )
}

interface ToastContainerProps {
  toasts: Array<{ id: string; message: string; type?: ToastProps['type'] }>
  onClose: (id: string) => void
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-80 flex flex-col gap-2 items-center pointer-events-none">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => onClose(toast.id)}
        />
      ))}
    </div>
  )
}

// Simple hook for using toasts
export function useToast() {
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type?: ToastProps['type'] }>>([])

  const showToast = useCallback((message: string, type?: ToastProps['type']) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const closeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return { toasts, showToast, closeToast }
}