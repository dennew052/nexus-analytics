import type { RevenueGranularity, RevenuePoint } from '@/shared/api/types'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { Card, CardHeader, EmptyState, ErrorState, Skeleton, Tabs } from '@/shared/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface RevenueChartProps {
  points?: RevenuePoint[]
  granularity: RevenueGranularity
  onGranularityChange: (g: RevenueGranularity) => void
  totalCurrent?: number
  totalPrevious?: number
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}

export function RevenueChart({
  points,
  granularity,
  onGranularityChange,
  totalCurrent = 0,
  totalPrevious = 0,
  isLoading,
  isError,
  onRetry,
}: RevenueChartProps) {
  const { t } = useTranslation()
  const { formatCurrency, formatCompact } = useLocaleFormat()
  const [showPrevious, setShowPrevious] = useState(true)

  const granularityTabs = [
    { id: 'daily', label: t('overview.daily', 'Daily') },
    { id: 'weekly', label: t('overview.weekly', 'Weekly') },
    { id: 'monthly', label: t('overview.monthly', 'Monthly') },
  ]

  return (
    <Card className="flex flex-col h-full">
      <CardHeader
        title={t('overview.revenueOverview', 'Revenue Overview')}
        description={
          !isLoading && !isError
            ? `${formatCurrency(totalCurrent)} ${t('overview.vsPrev', 'vs')} ${formatCurrency(totalPrevious)}`
            : t('overview.revenueDesc', 'Revenue performance over time')
        }
        actions={
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setShowPrevious((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2.5 py-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)]"
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: showPrevious ? 'var(--text-muted)' : 'var(--border-strong)',
                }}
              />
              {t('overview.comparePrevious', 'Compare previous')}
            </button>
            <Tabs
              variant="pill"
              items={granularityTabs}
              activeId={granularity}
              onChange={(id) => onGranularityChange(id as RevenueGranularity)}
            />
          </div>
        }
      />

      {isLoading ? (
        <div className="h-[300px] flex flex-col justify-end gap-3 pt-4">
          <Skeleton height={240} className="w-full" />
        </div>
      ) : isError ? (
        <ErrorState onRetry={onRetry} />
      ) : !points || points.length === 0 ? (
        <EmptyState title={t('common.noData')} />
      ) : (
        <>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revCurrent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-muted)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => formatCompact(v)}
                  width={54}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null
                    const cur = payload.find((p) => p.dataKey === 'current')?.value as number | undefined
                    const prev = payload.find((p) => p.dataKey === 'previous')?.value as number | undefined
                    const row = payload[0]?.payload as RevenuePoint | undefined
                    return (
                      <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3 shadow-[var(--shadow-lg)] text-xs">
                        <p className="font-semibold text-[var(--text-primary)] mb-1.5">{label}</p>
                        {cur !== undefined && (
                          <div className="flex items-center justify-between gap-4 text-[var(--text-secondary)]">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-indigo-500" />
                              {t('overview.currentPeriod', 'Current')}
                            </span>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {formatCurrency(cur)}
                            </span>
                          </div>
                        )}
                        {showPrevious && prev !== undefined && (
                          <div className="flex items-center justify-between gap-4 text-[var(--text-muted)] mt-1">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-slate-400" />
                              {t('overview.previousLabel', 'Previous')}
                            </span>
                            <span className="font-medium">{formatCurrency(prev)}</span>
                          </div>
                        )}
                        {row && (
                          <div className="mt-1.5 pt-1.5 border-t border-[var(--border-muted)] text-[var(--text-muted)]">
                            {t('overview.ordersCount', 'Orders')}: {row.orders}
                          </div>
                        )}
                      </div>
                    )
                  }}
                />
                {showPrevious && (
                  <Area
                    type="monotone"
                    dataKey="previous"
                    stroke="var(--text-disabled)"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="current"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#revCurrent)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Custom Legend */}
          <div className="flex items-center justify-center gap-6 mt-3 pt-3 border-t border-[var(--border-muted)] text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-indigo-500 rounded" />
              <span>{t('overview.currentPeriod', 'Current period')}</span>
            </div>
            {showPrevious && (
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-[var(--text-disabled)]" />
                <span>{t('overview.previousLabel', 'Previous period')}</span>
              </div>
            )}
          </div>
        </>
      )}
    </Card>
  )
}
