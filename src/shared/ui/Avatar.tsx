import { cn } from '@/shared/lib/cn'
import React from 'react'

interface AvatarProps {
  src?: string | null
  alt?: string
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

// Generate a consistent color from a string
function getAvatarColor(name: string): string {
  const colors = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
    '#f59e0b', '#10b981', '#06b6d4', '#3b82f6',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]!
}

export function Avatar({ src, alt, name = '', size = 'md', className }: AvatarProps) {
  const [imgError, setImgError] = React.useState(false)
  const initials = name ? getInitials(name) : '?'
  const color = name ? getAvatarColor(name) : '#6366f1'

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt ?? name}
        onError={() => setImgError(true)}
        className={cn(
          'rounded-full object-cover shrink-0',
          sizeClasses[size],
          className,
        )}
      />
    )
  }

  return (
    <span
      aria-label={alt ?? name}
      className={cn(
        'inline-flex items-center justify-center rounded-full shrink-0 font-semibold text-white select-none',
        sizeClasses[size],
        className,
      )}
      style={{ backgroundColor: color }}
    >
      {initials}
    </span>
  )
}
