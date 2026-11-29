import { cn } from '@/shared/lib/cn'
import React from 'react'

interface SkeletonProps {
  className?: string
  width?: string | number
  height?: string | number
  rounded?: boolean
  count?: number
}

export function Skeleton({ className, width, height, rounded = false, count = 1 }: SkeletonProps) {
  const style: React.CSSProperties = {}
  if (width) style.width = typeof width === 'number' ? `${width}px` : width
  if (height) style.height = typeof height === 'number' ? `${height}px` : height

  const items = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      style={style}
      className={cn(
        'skeleton',
        rounded ? 'rounded-full' : 'rounded-[var(--radius-md)]',
        className,
      )}
      aria-hidden="true"
    />
  ))

  if (count === 1) return items[0]!
  return <>{items}</>
}

// Card skeleton
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5', className)}>
      <Skeleton height={16} width={120} className="mb-4" />
      <Skeleton height={32} width={180} className="mb-2" />
      <Skeleton height={14} width={100} />
    </div>
  )
}

// Table skeleton
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height={52} className="w-full" />
      ))}
    </div>
  )
}
