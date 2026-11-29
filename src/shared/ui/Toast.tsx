import { cn } from '@/shared/lib/cn'
import { subscribeToasts, toast, type Toast, type ToastVariant } from './toastUtils'
import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'

const variantConfig: Record<ToastVariant, { icon: React.ReactNode; classes: string }> = {
  success: {
    icon: (
      <svg className="w-5 h-5 text-[var(--color-success)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    classes: 'border-l-4 border-[var(--color-success)]',
  },
  error: {
    icon: (
      <svg className="w-5 h-5 text-[var(--color-danger)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    classes: 'border-l-4 border-[var(--color-danger)]',
  },
  warning: {
    icon: (
      <svg className="w-5 h-5 text-[var(--color-warning)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    classes: 'border-l-4 border-[var(--color-warning)]',
  },
  info: {
    icon: (
      <svg className="w-5 h-5 text-[var(--color-info)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    classes: 'border-l-4 border-[var(--color-info)]',
  },
}

function ToastItem({ t, onDismiss }: { t: Toast; onDismiss: (id: string) => void }) {
  const config = variantConfig[t.variant]

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        'toast-enter flex items-start gap-3 p-4 rounded-[var(--radius-lg)]',
        'bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]',
        'border border-[var(--border-default)] min-w-[300px] max-w-[400px]',
        config.classes,
      )}
    >
      <span className="shrink-0 mt-0.5">{config.icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{t.title}</p>
        {t.description && (
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{t.description}</p>
        )}
      </div>
      <button
        onClick={() => onDismiss(t.id)}
        aria-label="Dismiss notification"
        className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

export function ToastContainer() {
  const [currentToasts, setCurrentToasts] = React.useState<Toast[]>([])

  useEffect(() => {
    return subscribeToasts(setCurrentToasts)
  }, [])

  if (currentToasts.length === 0) return null

  return createPortal(
    <div
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2 items-end"
    >
      {currentToasts.map((t) => (
        <ToastItem key={t.id} t={t} onDismiss={toast.dismiss} />
      ))}
    </div>,
    document.body,
  )
}
