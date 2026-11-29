import { cn } from '@/shared/lib/cn'
import React from 'react'

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted'
type BadgeSize = 'sm' | 'md' | 'lg'

interface BadgeProps {
  variant?: BadgeVariant
  size?: BadgeSize
  dot?: boolean
  className?: string
  children: React.ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    'bg-[var(--bg-muted)] text-[var(--text-secondary)] border border-[var(--border-default)]',
  primary:
    'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border border-[var(--color-primary)]/20',
  success:
    'bg-[var(--color-success-subtle)] text-[var(--color-success-text)] border border-[var(--color-success)]/20',
  warning:
    'bg-[var(--color-warning-subtle)] text-[var(--color-warning-text)] border border-[var(--color-warning)]/20',
  danger:
    'bg-[var(--color-danger-subtle)] text-[var(--color-danger-text)] border border-[var(--color-danger)]/20',
  info:
    'bg-[var(--color-info-subtle)] text-[var(--color-info-text)] border border-[var(--color-info)]/20',
  muted:
    'bg-[var(--bg-muted)] text-[var(--text-muted)] border border-transparent',
}

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-[var(--text-muted)]',
  primary: 'bg-[var(--color-primary)]',
  success: 'bg-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]',
  danger: 'bg-[var(--color-danger)]',
  info: 'bg-[var(--color-info)]',
  muted: 'bg-[var(--text-disabled)]',
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2 py-0.5 text-xs',
  lg: 'px-2.5 py-1 text-sm',
}

export function Badge({ variant = 'default', size = 'md', dot = false, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    >
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])} aria-hidden="true" />
      )}
      {children}
    </span>
  )
}
