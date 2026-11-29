import { cn } from '@/shared/lib/cn'
import { Card } from '@/shared/ui'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import React from 'react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'

interface KpiCardProps {
  title: string
  value: string
  previousLabel?: string
  previousValue?: string
  changePercent: number
  sparkline: number[]
  icon?: React.ReactNode
  positiveIsGood?: boolean
}

export function KpiCard({
  title,
  value,
  previousLabel,
  previousValue,
  changePercent,
  sparkline,
  icon,
  positiveIsGood = true,
}: KpiCardProps) {
  const isPositive = changePercent >= 0
  const isGood = positiveIsGood ? isPositive : !isPositive

  const chartData = sparkline.map((v, idx) => ({ idx, val: v }))
  const strokeColor = isGood ? 'var(--color-success)' : 'var(--color-danger)'
  const gradientId = `spark-${title.replace(/\s+/g, '-').toLowerCase()}`

  return (
    <Card className="flex flex-col justify-between gap-3 hover:shadow-[var(--shadow-md)] transition-shadow">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[var(--text-muted)] truncate">{title}</span>
        {icon && (
          <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)] truncate">
            {value}
          </div>
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full',
                isGood
                  ? 'bg-[var(--color-success-subtle)] text-[var(--color-success-text)]'
                  : 'bg-[var(--color-danger-subtle)] text-[var(--color-danger-text)]',
              )}
            >
              {isPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              {Math.abs(changePercent).toFixed(1)}%
            </span>
            {previousValue && (
              <span className="text-xs text-[var(--text-muted)] truncate">
                {previousLabel ? `${previousLabel}: ` : ''}
                {previousValue}
              </span>
            )}
          </div>
        </div>

        <div className="w-24 h-12 shrink-0" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="val"
                stroke={strokeColor}
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  )
}
