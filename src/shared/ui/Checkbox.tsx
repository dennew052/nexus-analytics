import { cn } from '@/shared/lib/cn'
import React from 'react'

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  description?: string
  indeterminate?: boolean
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, indeterminate = false, className, id, ...props }, ref) => {
    const checkId = id ?? `checkbox-${Math.random().toString(36).slice(2, 9)}`
    const internalRef = React.useRef<HTMLInputElement>(null)

    React.useImperativeHandle(ref, () => internalRef.current!)

    React.useEffect(() => {
      if (internalRef.current) {
        internalRef.current.indeterminate = indeterminate
      }
    }, [indeterminate])

    return (
      <div className="flex items-start gap-2.5">
        <input
          ref={internalRef}
          type="checkbox"
          id={checkId}
          className={cn(
            'mt-0.5 w-4 h-4 rounded border border-[var(--border-strong)]',
            'bg-[var(--bg-surface)] text-[var(--color-primary)]',
            'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:ring-offset-1',
            'transition-colors cursor-pointer',
            'checked:bg-[var(--color-primary)] checked:border-[var(--color-primary)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            className,
          )}
          {...props}
        />
        {(label || description) && (
          <label htmlFor={checkId} className="flex flex-col cursor-pointer">
            {label && <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>}
            {description && <span className="text-xs text-[var(--text-muted)]">{description}</span>}
          </label>
        )}
      </div>
    )
  },
)

Checkbox.displayName = 'Checkbox'

// Switch
interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  description?: string
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, description, id, checked, ...props }, ref) => {
    const switchId = id ?? `switch-${Math.random().toString(36).slice(2, 9)}`

    return (
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <input
            ref={ref}
            type="checkbox"
            id={switchId}
            role="switch"
            aria-checked={checked}
            checked={checked}
            className="sr-only peer"
            {...props}
          />
          <label
            htmlFor={switchId}
            className={cn(
              'flex items-center w-10 h-6 rounded-full cursor-pointer transition-colors duration-200',
              'bg-[var(--border-strong)] peer-checked:bg-[var(--color-primary)]',
              'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-primary)]/30 peer-focus-visible:ring-offset-2',
            )}
          >
            <span
              className={cn(
                'w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ml-1',
                'peer-checked:translate-x-4',
                checked ? 'translate-x-4' : 'translate-x-0',
              )}
            />
          </label>
        </div>
        {(label || description) && (
          <label htmlFor={switchId} className="flex flex-col cursor-pointer">
            {label && <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>}
            {description && <span className="text-xs text-[var(--text-muted)]">{description}</span>}
          </label>
        )}
      </div>
    )
  },
)

Switch.displayName = 'Switch'
