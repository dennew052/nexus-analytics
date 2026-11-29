import { cn } from '@/shared/lib/cn'
import React from 'react'
import { createPortal } from 'react-dom'

interface DropdownMenuProps {
  trigger: React.ReactNode
  children: React.ReactNode
  align?: 'left' | 'right'
  className?: string
}

export function DropdownMenu({ trigger, children, align = 'left', className }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const [position, setPosition] = React.useState({ top: 0, left: 0 })

  const handleToggle = () => {
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      setPosition({
        top: rect.bottom + window.scrollY + 4,
        left: align === 'left' ? rect.left + window.scrollX : rect.right + window.scrollX,
      })
    }
    setOpen((v) => !v)
  }

  React.useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative inline-block">
      <div onClick={handleToggle}>{trigger}</div>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            onClick={() => setOpen(false)}
            style={{
              position: 'absolute',
              top: position.top,
              ...(align === 'right'
                ? { right: window.innerWidth - position.left }
                : { left: position.left }),
              zIndex: 100,
            }}
            className={cn(
              'min-w-[160px] rounded-[var(--radius-lg)] border border-[var(--border-default)]',
              'bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)] py-1 overflow-hidden',
              className,
            )}
          >
            {children}
          </div>,
          document.body,
        )}
    </div>
  )
}

interface DropdownItemProps {
  onClick?: () => void
  disabled?: boolean
  variant?: 'default' | 'danger'
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function DropdownItem({
  onClick,
  disabled = false,
  variant = 'default',
  icon,
  children,
  className,
}: DropdownItemProps) {
  return (
    <button
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex items-center gap-2.5 w-full px-3 py-2 text-sm transition-colors text-left',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variant === 'danger'
          ? 'text-[var(--color-danger)] hover:bg-[var(--color-danger-subtle)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]',
        className,
      )}
    >
      {icon && <span className="shrink-0 opacity-70">{icon}</span>}
      {children}
    </button>
  )
}

export function DropdownSeparator() {
  return <div className="my-1 border-t border-[var(--border-muted)]" role="separator" />
}
