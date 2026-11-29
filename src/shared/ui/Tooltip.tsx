import { cn } from '@/shared/lib/cn'
import React from 'react'

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  className?: string
}

export function Tooltip({ content, children, side = 'top', delay = 300, className }: TooltipProps) {
  const [visible, setVisible] = React.useState(false)
  const [position, setPosition] = React.useState({ x: 0, y: 0 })
  const triggerRef = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const showTooltip = () => {
    timer.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        const x = rect.left + rect.width / 2 + window.scrollX
        const y =
          side === 'bottom'
            ? rect.bottom + window.scrollY + 8
            : rect.top + window.scrollY - 8
        setPosition({ x, y })
        setVisible(true)
      }
    }, delay)
  }

  const hideTooltip = () => {
    clearTimeout(timer.current)
    setVisible(false)
  }

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        className="inline-flex"
      >
        {children}
      </div>
      {visible && (
        <div
          role="tooltip"
          style={{
            position: 'fixed',
            left: position.x,
            top: position.y,
            transform: side === 'top' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
            zIndex: 9999,
          }}
          className={cn(
            'px-2.5 py-1.5 text-xs font-medium rounded-[var(--radius-md)]',
            'bg-[var(--text-primary)] text-[var(--bg-base)]',
            'shadow-[var(--shadow-lg)] pointer-events-none whitespace-nowrap',
            className,
          )}
        >
          {content}
        </div>
      )}
    </>
  )
}
