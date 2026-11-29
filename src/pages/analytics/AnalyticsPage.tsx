import type { ProductCategory } from '@/entities/product/types'
import { useAnalyticsData, useProductsList } from '@/features/analytics/api/useAnalyticsQueries'
import { useSettingsStore } from '@/features/settings/model/settingsStore'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { calcPercentChange, downloadCSV, generateCSV } from '@/shared/lib/utils'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardSkeleton,
  DateRangePicker,
  EmptyState,
  ErrorBoundary,
  ErrorState,
  Select,
  Skeleton,
  Switch,
  getPresetDates,
  toast,
  type DateRangeValue,
} from '@/shared/ui'
import { Download, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const CATEGORY_OPTIONS: Array<{ value: ProductCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All Categories' },
  { value: 'SaaS Subscriptions', label: 'SaaS Subscriptions' },
  { value: 'Enterprise Licenses', label: 'Enterprise Licenses' },
  { value: 'Cloud Add-ons', label: 'Cloud Add-ons' },
  { value: 'Consulting Services', label: 'Consulting Services' },
]

export default function AnalyticsPage() {
  const { t } = useTranslation()
  const defaultPeriod = useSettingsStore((s) => s.preferences.defaultPeriod)
  const { formatCurrency, formatNumber, formatCompact } = useLocaleFormat()

  const [dateRange, setDateRange] = useState<DateRangeValue>(() => ({
    preset: defaultPeriod,
    ...getPresetDates(defaultPeriod),
  }))
  const [category, setCategory] = useState<ProductCategory | 'all'>('all')
  const [productId, setProductId] = useState<string>('all')
  const [comparePeriods, setComparePeriods] = useState(true)

  const productsQuery = useProductsList()
  const analyticsQuery = useAnalyticsData({
    from: dateRange.from,
    to: dateRange.to,
    category,
    productId,
  })

  const productOptions = useMemo(() => {
    const list = productsQuery.data ?? []
    const filtered = category === 'all' ? list : list.filter((p) => p.category === category)
    return [
      { value: 'all', label: t('analytics.allProducts', 'All Products') },
      ...filtered.map((p) => ({ value: p.id, label: p.name })),
    ]
  }, [productsQuery.data, category, t])

  const handleCategoryChange = (val: string) => {
    setCategory(val as ProductCategory | 'all')
    setProductId('all')
  }

  const handleResetFilters = () => {
    setDateRange({ preset: defaultPeriod, ...getPresetDates(defaultPeriod) })
    setCategory('all')
    setProductId('all')
    setComparePeriods(true)
  }

  const handleExportCsv = () => {
    const data = analyticsQuery.data
    if (!data) return

    const rows = data.productPerformance.map((p) => ({
      productId: p.id,
      name: p.name,
      category: p.category,
      sales: p.sales,
      revenue: p.revenue,
      conversionRate: `${p.conversion}%`,
      periodFrom: dateRange.from,
      periodTo: dateRange.to,
    }))

    const csv = generateCSV(rows, {
      productId: 'Product ID',
      name: 'Product Name',
      category: 'Category',
      sales: 'Sales',
      revenue: 'Revenue',
      conversionRate: 'Conversion Rate',
      periodFrom: 'From',
      periodTo: 'To',
    })
    downloadCSV(csv, `nexus-analytics-${dateRange.from}-to-${dateRange.to}.csv`)
    toast.success(t('analytics.exportSuccess', 'Analytics exported to CSV'))
  }

  const data = analyticsQuery.data
  const isLoading = analyticsQuery.isLoading
  const isError = analyticsQuery.isError

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('analytics.title', 'Analytics')}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {t('analytics.subtitle', 'Deep-dive into revenue, user acquisition, funnel & product performance')}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="outline"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportCsv}
            disabled={!data || data.productPerformance.length === 0}
          >
            {t('common.exportCsv')}
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <DateRangePicker
              value={dateRange}
              onChange={setDateRange}
              presets={[
                { value: '7d', label: t('datePresets.7d') },
                { value: '30d', label: t('datePresets.30d') },
                { value: '90d', label: t('datePresets.90d') },
                { value: '12m', label: t('datePresets.12m') },
              ]}
              customLabel={t('common.customRange')}
              applyLabel={t('common.apply')}
              fromLabel={t('common.from')}
              toLabel={t('common.to')}
            />

            <Select
              aria-label={t('analytics.categoryFilter', 'Category')}
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              options={CATEGORY_OPTIONS}
              className="min-w-[180px]"
            />

            <Select
              aria-label={t('analytics.productFilter', 'Product')}
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              options={productOptions}
              className="min-w-[200px]"
            />
          </div>

          <div className="flex items-center gap-4">
            <Switch
              label={t('analytics.comparePeriods', 'Compare periods')}
              checked={comparePeriods}
              onChange={(e) => setComparePeriods(e.target.checked)}
            />
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleResetFilters}
            >
              {t('common.resetFilters')}
            </Button>
          </div>
        </div>
      </Card>

      {/* Summary Strip */}
      {isError ? (
        <ErrorState onRetry={() => analyticsQuery.refetch()} />
      ) : isLoading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryStatCard
            label={t('analytics.revenue', 'Filtered Revenue')}
            value={formatCurrency(data.summary.revenue)}
            change={calcPercentChange(data.summary.revenue, data.summary.previousRevenue)}
          />
          <SummaryStatCard
            label={t('analytics.newUsers', 'New Users')}
            value={formatNumber(data.summary.newUsers)}
            change={calcPercentChange(data.summary.newUsers, Math.max(1, data.summary.previousNewUsers))}
          />
          <SummaryStatCard
            label={t('analytics.conversionRate', 'Conversion Rate')}
            value={`${data.summary.conversionRate}%`}
            change={calcPercentChange(data.summary.conversionRate, Math.max(0.1, data.summary.previousConversionRate))}
          />
          <SummaryStatCard
            label={t('analytics.transactionsCount', 'Transactions')}
            value={formatNumber(data.summary.transactionsCount)}
          />
        </div>
      )}

      {/* Charts Row 1: Revenue Analytics + User Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ErrorBoundary variant="widget">
          <Card>
            <CardHeader
              title={t('analytics.revenueAnalytics', 'Revenue Analytics')}
              description={t('analytics.revenueAnalyticsDesc', 'Revenue trend over the selected date range')}
            />
            {isLoading ? (
              <Skeleton height={280} className="w-full" />
            ) : !data || data.revenueOverTime.length === 0 ? (
              <EmptyState title={t('common.noData')} />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.revenueOverTime} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="anRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-muted)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatCompact(v)} width={52} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-default)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val) => formatCurrency(Number(val ?? 0))}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name={t('overview.currentPeriod', 'Current')}
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      fill="url(#anRevGrad)"
                    />
                    {comparePeriods && (
                      <Area
                        type="monotone"
                        dataKey="previousRevenue"
                        name={t('overview.previousLabel', 'Previous')}
                        stroke="#94a3b8"
                        strokeWidth={1.75}
                        strokeDasharray="4 4"
                        fill="none"
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </ErrorBoundary>

        <ErrorBoundary variant="widget">
          <Card>
            <CardHeader
              title={t('analytics.userGrowth', 'User Growth')}
              description={t('analytics.userGrowthDesc', 'New sign-ups and active users trajectory')}
            />
            {isLoading ? (
              <Skeleton height={280} className="w-full" />
            ) : !data || data.userGrowth.length === 0 ? (
              <EmptyState title={t('common.noData')} />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.userGrowth} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-muted)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} width={45} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-default)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="totalUsers"
                      name={t('analytics.totalUsers', 'Total Users')}
                      stroke="#8b5cf6"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="activeUsers"
                      name={t('analytics.activeUsers', 'Active Users')}
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="newUsers"
                      name={t('analytics.newUsers', 'New Users')}
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </ErrorBoundary>
      </div>

      {/* Charts Row 2: Conversion Funnel + Traffic Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ErrorBoundary variant="widget">
          <Card>
            <CardHeader
              title={t('analytics.conversionFunnel', 'Conversion Funnel')}
              description={t('analytics.conversionFunnelDesc', 'User progression from visit to paid conversion')}
            />
            {isLoading ? (
              <Skeleton height={280} className="w-full" />
            ) : !data || data.conversionFunnel.length === 0 ? (
              <EmptyState title={t('common.noData')} />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.conversionFunnel}
                    layout="vertical"
                    margin={{ top: 5, right: 24, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-muted)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="stage"
                      width={115}
                      tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-default)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val) => formatNumber(Number(val ?? 0))}
                    />
                    <Bar dataKey="users" name={t('analytics.users', 'Users')} fill="#6366f1" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </ErrorBoundary>

        <ErrorBoundary variant="widget">
          <Card>
            <CardHeader
              title={t('analytics.trafficSources', 'Traffic Sources')}
              description={t('analytics.trafficSourcesDesc', 'Acquisition channels by visitors and revenue')}
            />
            {isLoading ? (
              <Skeleton height={280} className="w-full" />
            ) : !data || data.trafficSources.length === 0 ? (
              <EmptyState title={t('common.noData')} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.trafficSources}
                        dataKey="visitors"
                        nameKey="source"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={78}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {data.trafficSources.map((s) => (
                          <Cell key={s.source} fill={s.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-default)',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {data.trafficSources.map((src) => (
                    <div key={src.source} className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: src.color }} />
                        <span className="text-[var(--text-secondary)] truncate">{src.source}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-semibold text-[var(--text-primary)]">{formatNumber(src.visitors)}</span>
                        <span className="text-[var(--text-muted)] ml-1.5">({formatCurrency(src.revenue)})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </ErrorBoundary>
      </div>

      {/* Charts Row 3: Geographic Distribution + Product Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ErrorBoundary variant="widget">
          <Card>
            <CardHeader
              title={t('analytics.geoDistribution', 'Geographic Distribution')}
              description={t('analytics.geoDistributionDesc', 'Top regions by active users and revenue share')}
            />
            {isLoading ? (
              <Skeleton height={260} className="w-full" />
            ) : !data || data.geographicDistribution.length === 0 ? (
              <EmptyState title={t('common.noData')} />
            ) : (
              <div className="space-y-3.5">
                {data.geographicDistribution.map((geo) => (
                  <div key={geo.code} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Badge size="sm" variant="muted">
                          {geo.code}
                        </Badge>
                        <span className="font-medium text-[var(--text-primary)]">{geo.country}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[var(--text-muted)]">{geo.users} users</span>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {formatCurrency(geo.revenue)}
                        </span>
                        <span className="text-[var(--text-muted)] w-10 text-right">{geo.share}%</span>
                      </div>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300"
                        style={{ width: `${geo.share}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </ErrorBoundary>

        <ErrorBoundary variant="widget">
          <Card>
            <CardHeader
              title={t('analytics.productPerformance', 'Product Performance')}
              description={t('analytics.productPerformanceDesc', 'Revenue generated by top filtered products')}
            />
            {isLoading ? (
              <Skeleton height={280} className="w-full" />
            ) : !data || data.productPerformance.length === 0 ? (
              <EmptyState
                title={t('common.noData')}
                description={t('analytics.emptyFilterHint', 'Try adjusting your category or date range filters.')}
                action={{ label: t('common.resetFilters'), onClick: handleResetFilters }}
              />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.productPerformance} margin={{ top: 10, right: 12, left: 0, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-muted)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      angle={-18}
                      textAnchor="end"
                      height={54}
                    />
                    <YAxis
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => formatCompact(v)}
                      width={52}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-default)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val) => formatCurrency(Number(val ?? 0))}
                    />
                    <Bar dataKey="revenue" name={t('analytics.revenueLabel', 'Revenue')} fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </ErrorBoundary>
      </div>
    </div>
  )
}

function SummaryStatCard({
  label,
  value,
  change,
}: {
  label: string
  value: string
  change?: number
}) {
  return (
    <Card>
      <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
      <div className="flex items-baseline justify-between gap-2 mt-2">
        <span className="text-2xl font-bold text-[var(--text-primary)]">{value}</span>
        {change !== undefined && (
          <Badge variant={change >= 0 ? 'success' : 'danger'} size="sm">
            {change >= 0 ? '+' : ''}
            {change.toFixed(1)}%
          </Badge>
        )}
      </div>
    </Card>
  )
}
