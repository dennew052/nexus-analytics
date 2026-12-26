import { cn } from '@/shared/lib/cn'
import React from 'react'

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  pageSizeOptions?: number[]
  className?: string
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  const getPageNumbers = () => {
    const delta = 1
    const range: (number | '...')[] = []
    for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) {
      range.push(i)
    }
    if (page - delta > 2) range.unshift('...')
    if (page + delta < totalPages - 1) range.push('...')
    range.unshift(1)
    if (totalPages > 1) range.push(totalPages)
    return range
  }

  const pages = getPageNumbers()

  return (
    <div className={cn('flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full max-w-full', className)}>
      <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
        <div className="text-xs sm:text-sm text-[var(--text-muted)] whitespace-nowrap">
          {total === 0 ? 'No results' : `${start}–${end} of ${total}`}
        </div>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-[var(--text-muted)] sm:hidden">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="border border-[var(--border-default)] rounded-[var(--radius-md)] px-2 py-1 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            >
              {pageSizeOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center sm:justify-end gap-2 w-full sm:w-auto flex-wrap">
        {onPageSizeChange && (
          <div className="hidden sm:flex items-center gap-2 text-sm text-[var(--text-muted)]">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="border border-[var(--border-default)] rounded-[var(--radius-md)] px-2 py-1 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            >
              {pageSizeOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}

        <nav aria-label="Pagination" className="flex items-center justify-center gap-0.5 sm:gap-1 flex-wrap max-w-full">
          <PageBtn onClick={() => onPageChange(1)} disabled={page === 1} aria-label="First page">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
            </svg>
          </PageBtn>
          <PageBtn onClick={() => onPageChange(page - 1)} disabled={page === 1} aria-label="Previous page">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </PageBtn>

          {pages.map((p, i) =>
            p === '...' ? (
              <span key={`ellipsis-${i}`} className="px-1 sm:px-2 text-[var(--text-muted)] text-xs sm:text-sm">…</span>
            ) : (
              <PageBtn
                key={p}
                onClick={() => onPageChange(p)}
                active={p === page}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </PageBtn>
            ),
          )}

          <PageBtn onClick={() => onPageChange(page + 1)} disabled={page === totalPages} aria-label="Next page">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </PageBtn>
          <PageBtn onClick={() => onPageChange(totalPages)} disabled={page === totalPages} aria-label="Last page">
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M6 5l7 7-7 7" />
            </svg>
          </PageBtn>
        </nav>
      </div>
    </div>
  )
}

function PageBtn({
  children,
  onClick,
  disabled,
  active,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center min-w-[28px] h-8 px-1.5 text-xs sm:min-w-[32px] sm:px-2 sm:text-sm font-medium rounded-[var(--radius-md)] transition-colors',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        active
          ? 'bg-[var(--color-primary)] text-white'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]',
      )}
      {...props}
    >
      {children}
    </button>
  )
}
