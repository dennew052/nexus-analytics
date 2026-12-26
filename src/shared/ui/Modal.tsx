import { cn } from '@/shared/lib/cn'
import React from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children?: React.ReactNode
  footer?: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeClasses = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-2xl',
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md', className }: ModalProps) {
  const contentRef = React.useRef<HTMLDivElement>(null)

  // Keyboard handling
  React.useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  // Focus trap
  React.useEffect(() => {
    if (open) {
      const prevFocus = document.activeElement as HTMLElement
      setTimeout(() => contentRef.current?.focus(), 10)
      return () => prevFocus?.focus()
    }
  }, [open])

  // Prevent body scroll
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = '' }
    }
  }, [open])

  if (!open) return null

  const getViewport = () => {
    const viewport = window.visualViewport

    return {
      width: viewport?.width ?? document.documentElement.clientWidth,
      height: viewport?.height ?? window.innerHeight,
      left: viewport?.offsetLeft ?? 0,
      top: viewport?.offsetTop ?? 0,
    }
  }

  const viewport = window.visualViewport

  const viewportWidth = viewport?.width ?? document.documentElement.clientWidth
  const viewportHeight = viewport?.height ?? window.innerHeight
  const viewportLeft = viewport?.offsetLeft ?? 0
  const viewportTop = viewport?.offsetTop ?? 0

  return createPortal(
    <div
      className="modal-overlay-enter z-[9999] flex items-center justify-center p-3 sm:p-4"
      style={{
        position: 'fixed',
        inset: 'auto',
        left: getViewport().left,
        top: getViewport().top,
        width: getViewport().width,
        height: getViewport().height,
        boxSizing: 'border-box',
        backgroundColor: 'var(--bg-overlay)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="presentation"
    >
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        aria-describedby={description ? 'modal-description' : undefined}
        tabIndex={-1}
        className={cn(
          'modal-content-enter w-full max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-y-auto',
          'rounded-[var(--radius-xl)] bg-[var(--bg-surface)] shadow-[var(--shadow-xl)]',
          'border border-[var(--border-default)] outline-none',
          sizeClasses[size],
          className,
        )}
      >
        {/* Header */}
        {(title || description) && (
          <div
            className={cn(
              'flex items-start justify-between gap-4 p-4 sm:p-5',
              (children || footer) && 'border-b border-[var(--border-default)]',
            )}
          >
            <div className="min-w-0">
              {title && (
                <h2 id="modal-title" className="text-base font-semibold text-[var(--text-primary)]">
                  {title}
                </h2>
              )}
              {description && (
                <p id="modal-description" className="text-sm text-[var(--text-muted)] mt-1">
                  {description}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Close dialog"
              className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1 rounded-[var(--radius-sm)] hover:bg-[var(--bg-muted)]"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Body */}
        {children !== undefined && children !== null && (
          <div className="p-4 sm:p-5">{children}</div>
        )}

        {/* Footer */}
        {footer && (
          <div
            className={cn(
              'flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3 p-4 sm:p-5',
              children !== undefined &&
                children !== null &&
                'border-t border-[var(--border-default)]',
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

// Confirm Dialog
interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'primary'
  loading?: boolean
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      description={description}
      footer={
        <>
          <button
            onClick={onClose}
            disabled={loading}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] border border-[var(--border-default)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              'w-full sm:w-auto px-4 py-2 text-sm font-medium rounded-[var(--radius-md)] text-white transition-colors disabled:opacity-50',
              variant === 'danger'
                ? 'bg-[var(--color-danger)] hover:bg-[var(--color-danger-hover)]'
                : 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]',
            )}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    />
  )
}
