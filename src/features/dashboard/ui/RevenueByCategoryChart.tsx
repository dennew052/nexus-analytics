import type { CategoryRevenue } from '@/shared/api/types'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { Card, CardHeader, EmptyState, Skeleton } from '@/shared/ui'
import { useTranslation } from 'react-i18next'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

interface RevenueByCategoryChartProps {
  data?: CategoryRevenue[]
  isLoading: boolean
}

export function RevenueByCategoryChart({ data, isLoading }: RevenueByCategoryChartProps) {
  const { t } = useTranslation()
  const { formatCurrency } = useLocaleFormat()

  const total = data?.reduce((s, d) => s + d.amount, 0) ?? 0

  return (
    <Card className="flex flex-col h-full">
      <CardHeader
        title={t('overview.revenueByCategory', 'Revenue by Category')}
        description={t('overview.categoryShare', 'Share across product lines')}
      />

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton height={180} className="w-full" />
          <Skeleton height={20} count={4} />
        </div>
      ) : !data || data.length === 0 || total === 0 ? (
        <EmptyState title={t('common.noData')} />
      ) : (
        <div className="flex flex-col flex-1 justify-between gap-4">
          <div className="h-[200px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const item = payload[0]?.payload as CategoryRevenue
                    return (
                      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 shadow-[var(--shadow-lg)] text-xs">
                        <p className="font-semibold text-[var(--text-primary)]">{item.category}</p>
                        <p className="text-[var(--text-secondary)] mt-0.5">
                          {formatCurrency(item.amount)} ({item.percent}%)
                        </p>
                      </div>
                    )
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] text-[var(--text-muted)]">
                {t('overview.total', 'Total')}
              </span>
              <span className="text-base font-bold text-[var(--text-primary)]">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {data.map((item) => (
              <div key={item.category} className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[var(--text-secondary)] truncate">{item.category}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {formatCurrency(item.amount)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] w-11 text-right">
                    {item.percent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
