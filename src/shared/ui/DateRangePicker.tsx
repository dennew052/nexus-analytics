import { cn } from '@/shared/lib/cn'
import { getPresetDates, type DateRangePreset, type DateRangeValue } from './dateRangeUtils'
import { Calendar, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface DateRangePickerProps {
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
  presets?: Array<{ value: Exclude<DateRangePreset, 'custom'>; label: string }>
  customLabel?: string
  applyLabel?: string
  fromLabel?: string
  toLabel?: string
  className?: string
}

const defaultPresets: Array<{ value: Exclude<DateRangePreset, 'custom'>; label: string }> = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '12m', label: 'Last 12 months' },
]

export function DateRangePicker({
  value,
  onChange,
  presets = defaultPresets,
  customLabel = 'Custom range',
  applyLabel = 'Apply',
  fromLabel = 'From',
  toLabel = 'To',
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const [customFrom, setCustomFrom] = useState(value.from)
  const [customTo, setCustomTo] = useState(value.to)
  const [mobileTop, setMobileTop] = useState<number | undefined>(undefined)
  const containerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setCustomFrom(value.from)
    setCustomTo(value.to)
  }, [value.from, value.to])

  useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        setOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [open])

  const activePreset = presets.find((p) => p.value === value.preset)
  const displayLabel = activePreset ? activePreset.label : `${value.from} – ${value.to}`

  const handlePresetClick = (preset: Exclude<DateRangePreset, 'custom'>) => {
    const dates = getPresetDates(preset)
    onChange({ preset, ...dates })
    setOpen(false)
  }

  const handleCustomApply = () => {
    if (!customFrom || !customTo) return
    const [from, to] = customFrom <= customTo ? [customFrom, customTo] : [customTo, customFrom]
    onChange({ preset: 'custom', from, to })
    setOpen(false)
  }

  const handleToggle = () => {
    if (!open && containerRef.current) {
      if (window.innerWidth < 640) {
        const rect = containerRef.current.getBoundingClientRect()
        const maxTop = Math.max(16, window.innerHeight - 360)
        setMobileTop(Math.min(rect.bottom + 8, maxTop))
      } else {
        setMobileTop(undefined)
      }
    }
    setOpen((v) => !v)
  }

  return (
    <div ref={containerRef} className={cn('relative inline-block max-w-full', className)}>
      <button
        type="button"
        onClick={handleToggle}
        aria-haspopup="true"
        aria-expanded={open}
        className={cn(
          'inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)]',
          'bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--text-primary)]',
          'hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] transition-colors',
          'max-w-full',
        )}
      >
        <Calendar className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
        <span className="truncate">{displayLabel}</span>
        <ChevronDown className={cn('w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          ref={panelRef}
          style={mobileTop !== undefined ? { top: mobileTop } : undefined}
          className={cn(
            'fixed inset-x-4 max-h-[calc(100dvh-2rem)] overflow-y-auto',
            'sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-72',
            'rounded-[var(--radius-lg)] border border-[var(--border-default)]',
            'bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)] p-3 z-50',
          )}
        >
          <div className="flex flex-col gap-1 mb-3">
            {presets.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => handlePresetClick(p.value)}
                className={cn(
                  'w-full text-left px-3 py-1.5 text-sm rounded-[var(--radius-md)] transition-colors',
                  value.preset === p.value
                    ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-medium'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="border-t border-[var(--border-muted)] pt-3">
            <p className="text-xs font-medium text-[var(--text-muted)] mb-2">{customLabel}</p>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div>
                <label className="text-[11px] text-[var(--text-muted)] block mb-1">{fromLabel}</label>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="text-[11px] text-[var(--text-muted)] block mb-1">{toLabel}</label>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleCustomApply}
              className="w-full py-1.5 text-xs font-medium rounded-[var(--radius-md)] bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors"
            >
              {applyLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
