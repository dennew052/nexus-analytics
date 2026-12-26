import { cn } from '@/shared/lib/cn'
import React from 'react'

export function Table({
  className,
  children,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div
      className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain"
      style={{
        WebkitOverflowScrolling: 'touch',
        contain: 'paint',
      }}
    >
      <table
        className={cn('w-full min-w-[700px] border-collapse text-left text-sm', className)}
        {...props}
      >
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ className, children, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn(
        'border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]',
        className,
      )}
      {...props}
    >
      {children}
    </thead>
  )
}

export function TableBody({ className, children, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody className={cn('divide-y divide-[var(--border-muted)]', className)} {...props}>
      {children}
    </tbody>
  )
}

export function TableRow({
  className,
  children,
  hover = true,
  selected = false,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & { hover?: boolean; selected?: boolean }) {
  return (
    <tr
      className={cn(
        'transition-colors',
        hover && 'hover:bg-[var(--bg-subtle)]',
        selected && 'bg-[var(--color-primary-subtle)]/50',
        className,
      )}
      {...props}
    >
      {children}
    </tr>
  )
}

export function TableHead({
  className,
  children,
  sortable,
  sorted,
  onSort,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & {
  sortable?: boolean
  sorted?: 'asc' | 'desc' | false
  onSort?: () => void
}) {
  return (
    <th
      className={cn(
        'px-4 py-3 font-semibold text-[var(--text-muted)] whitespace-nowrap select-none',
        sortable && 'cursor-pointer hover:text-[var(--text-primary)]',
        className,
      )}
      onClick={sortable ? onSort : undefined}
      {...props}
    >
      <div className="inline-flex items-center gap-1.5">
        {children}
        {sortable && (
          <span className="inline-flex flex-col text-[10px] leading-none opacity-60">
            <span className={cn(sorted === 'asc' && 'text-[var(--color-primary)] opacity-100')}>▲</span>
            <span className={cn(sorted === 'desc' && 'text-[var(--color-primary)] opacity-100')}>▼</span>
          </span>
        )}
      </div>
    </th>
  )
}

export function TableCell({ className, children, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('px-4 py-3.5 text-[var(--text-primary)] align-middle', className)} {...props}>
      {children}
    </td>
  )
}
