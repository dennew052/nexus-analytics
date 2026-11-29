import {
  useDashboardOverview,
  useDashboardRevenue,
} from '@/features/dashboard/api/useDashboardQueries'
import { ActivityFeedWidget } from '@/features/dashboard/ui/ActivityFeedWidget'
import { KpiCard } from '@/features/dashboard/ui/KpiCard'
import { RecentTransactionsWidget } from '@/features/dashboard/ui/RecentTransactionsWidget'
import { RevenueByCategoryChart } from '@/features/dashboard/ui/RevenueByCategoryChart'
import { RevenueChart } from '@/features/dashboard/ui/RevenueChart'
import { TopProductsWidget } from '@/features/dashboard/ui/TopProductsWidget'
import { useSettingsStore } from '@/features/settings/model/settingsStore'
import type { RevenueGranularity } from '@/shared/api/types'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { downloadCSV, generateCSV } from '@/shared/lib/utils'
import {
  Button,
  CardSkeleton,
  DateRangePicker,
  ErrorBoundary,
  ErrorState,
  getPresetDates,
  toast,
  type DateRangeValue,
} from '@/shared/ui'
import { DollarSign, Download, Percent, ShoppingBag, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export default function OverviewPage() {
  const { t } = useTranslation()
  const defaultPeriod = useSettingsStore((s) => s.preferences.defaultPeriod)
  const { formatCurrency, formatNumber } = useLocaleFormat()

  const [dateRange, setDateRange] = useState<DateRangeValue>(() => ({
    preset: defaultPeriod,
    ...getPresetDates(defaultPeriod),
  }))
  const [granularity, setGranularity] = useState<RevenueGranularity>('daily')

  const overviewQuery = useDashboardOverview(dateRange.from, dateRange.to)
  const revenueQuery = useDashboardRevenue(dateRange.from, dateRange.to, granularity)

  const handleExportReport = () => {
    const data = overviewQuery.data
    if (!data) return

    const rows: Record<string, unknown>[] = [
      {
        section: 'KPI',
        metric: 'Total Revenue',
        value: data.kpis.totalRevenue.value,
        previousValue: data.kpis.totalRevenue.previousValue,
        changePercent: `${data.kpis.totalRevenue.changePercent}%`,
      },
      {
        section: 'KPI',
        metric: 'Total Users',
        value: data.kpis.totalUsers.value,
        previousValue: data.kpis.totalUsers.previousValue,
        changePercent: `${data.kpis.totalUsers.changePercent}%`,
      },
      {
        section: 'KPI',
        metric: 'Conversion Rate (%)',
        value: data.kpis.conversionRate.value,
        previousValue: data.kpis.conversionRate.previousValue,
        changePercent: `${data.kpis.conversionRate.changePercent}%`,
      },
      {
        section: 'KPI',
        metric: 'Average Order Value',
        value: data.kpis.averageOrderValue.value,
        previousValue: data.kpis.averageOrderValue.previousValue,
        changePercent: `${data.kpis.averageOrderValue.changePercent}%`,
      },
      ...data.revenueByCategory.map((c) => ({
        section: 'Category Revenue',
        metric: c.category,
        value: c.amount,
        previousValue: '',
        changePercent: `${c.percent}%`,
      })),
    ]

    const csv = generateCSV(rows, {
      section: 'Section',
      metric: 'Metric',
      value: 'Value',
      previousValue: 'Previous Value',
      changePercent: 'Change / Share',
    })
    downloadCSV(csv, `nexus-overview-${dateRange.from}-to-${dateRange.to}.csv`)
    toast.success(t('overview.exportSuccess', 'Report exported'), `nexus-overview-${dateRange.from}.csv`)
  }

  const kpis = overviewQuery.data?.kpis

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('overview.title', 'Overview')}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {t('overview.subtitle', 'Real-time key metrics, revenue trends and workspace activity')}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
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
          <Button
            variant="outline"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportReport}
            disabled={!overviewQuery.data}
          >
            {t('common.exportReport')}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <ErrorBoundary variant="widget">
        {overviewQuery.isError ? (
          <ErrorState onRetry={() => overviewQuery.refetch()} />
        ) : overviewQuery.isLoading || !kpis ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              title={t('overview.kpi.totalRevenue', 'Total Revenue')}
              value={formatCurrency(kpis.totalRevenue.value)}
              previousLabel={t('overview.prev', 'Prev')}
              previousValue={formatCurrency(kpis.totalRevenue.previousValue)}
              changePercent={kpis.totalRevenue.changePercent}
              sparkline={kpis.totalRevenue.sparkline}
              icon={<DollarSign className="w-4 h-4" />}
            />
            <KpiCard
              title={t('overview.kpi.totalUsers', 'Total Users')}
              value={formatNumber(kpis.totalUsers.value)}
              previousLabel={t('overview.prev', 'Prev')}
              previousValue={formatNumber(kpis.totalUsers.previousValue)}
              changePercent={kpis.totalUsers.changePercent}
              sparkline={kpis.totalUsers.sparkline}
              icon={<Users className="w-4 h-4" />}
            />
            <KpiCard
              title={t('overview.kpi.conversionRate', 'Conversion Rate')}
              value={`${kpis.conversionRate.value}%`}
              previousLabel={t('overview.prev', 'Prev')}
              previousValue={`${kpis.conversionRate.previousValue}%`}
              changePercent={kpis.conversionRate.changePercent}
              sparkline={kpis.conversionRate.sparkline}
              icon={<Percent className="w-4 h-4" />}
            />
            <KpiCard
              title={t('overview.kpi.aov', 'Average Order Value')}
              value={formatCurrency(kpis.averageOrderValue.value)}
              previousLabel={t('overview.prev', 'Prev')}
              previousValue={formatCurrency(kpis.averageOrderValue.previousValue)}
              changePercent={kpis.averageOrderValue.changePercent}
              sparkline={kpis.averageOrderValue.sparkline}
              icon={<ShoppingBag className="w-4 h-4" />}
            />
          </div>
        )}
      </ErrorBoundary>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ErrorBoundary variant="widget">
            <RevenueChart
              points={revenueQuery.data?.points}
              granularity={granularity}
              onGranularityChange={setGranularity}
              totalCurrent={revenueQuery.data?.totalCurrent}
              totalPrevious={revenueQuery.data?.totalPrevious}
              isLoading={revenueQuery.isLoading}
              isError={revenueQuery.isError}
              onRetry={() => revenueQuery.refetch()}
            />
          </ErrorBoundary>
        </div>

        <div>
          <ErrorBoundary variant="widget">
            <RevenueByCategoryChart
              data={overviewQuery.data?.revenueByCategory}
              isLoading={overviewQuery.isLoading}
            />
          </ErrorBoundary>
        </div>
      </div>

      {/* Bottom Widgets Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ErrorBoundary variant="widget">
            <RecentTransactionsWidget
              transactions={overviewQuery.data?.recentTransactions}
              isLoading={overviewQuery.isLoading}
            />
          </ErrorBoundary>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">
          <ErrorBoundary variant="widget">
            <TopProductsWidget
              products={overviewQuery.data?.topProducts}
              isLoading={overviewQuery.isLoading}
            />
          </ErrorBoundary>
          <ErrorBoundary variant="widget">
            <ActivityFeedWidget
              activities={overviewQuery.data?.activityFeed}
              isLoading={overviewQuery.isLoading}
            />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  )
}
