import { cn } from '@/shared/lib/cn'
import React from 'react'

interface TabItem {
  id: string
  label: string
  icon?: React.ReactNode
  count?: number
  disabled?: boolean
}

interface TabsProps {
  items: TabItem[]
  activeId: string
  onChange: (id: string) => void
  variant?: 'line' | 'pill'
  className?: string
}

export function Tabs({ items, activeId, onChange, variant = 'line', className }: TabsProps) {
  if (variant === 'pill') {
    return (
      <div
        role="tablist"
        className={cn(
          'inline-flex items-center gap-1 p-1 rounded-[var(--radius-lg)] bg-[var(--bg-muted)]',
          className,
        )}
      >
        {items.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={item.id === activeId}
            onClick={() => !item.disabled && onChange(item.id)}
            disabled={item.disabled}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-[var(--radius-md)] transition-all',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              item.id === activeId
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
            )}
          >
            {item.icon && <span>{item.icon}</span>}
            {item.label}
            {item.count !== undefined && (
              <span className="text-xs bg-[var(--bg-muted)] px-1.5 py-0.5 rounded-full">
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div
      role="tablist"
      className={cn('flex items-center border-b border-[var(--border-default)] gap-1', className)}
    >
      {items.map((item) => (
        <button
          key={item.id}
          role="tab"
          aria-selected={item.id === activeId}
          onClick={() => !item.disabled && onChange(item.id)}
          disabled={item.disabled}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            item.id === activeId
              ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
          )}
        >
          {item.icon && <span>{item.icon}</span>}
          {item.label}
          {item.count !== undefined && (
            <span
              className={cn(
                'text-xs px-1.5 py-0.5 rounded-full',
                item.id === activeId
                  ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                  : 'bg-[var(--bg-muted)] text-[var(--text-muted)]',
              )}
            >
              {item.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
