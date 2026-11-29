import type { Product, ProductCategory } from '@/entities/product/types'
import type { Transaction, TransactionStatus } from '@/entities/transaction/types'
import type { User } from '@/entities/user/types'

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface KpiMetric {
  value: number
  previousValue: number
  changePercent: number
  sparkline: number[]
}

export interface CategoryRevenue {
  category: ProductCategory
  amount: number
  percent: number
  color: string
}

export interface ActivityEvent {
  id: string
  type: 'new_user' | 'transaction_completed' | 'transaction_refunded' | 'status_changed'
  title: string
  description: string
  timestamp: string
  actorName: string
  actorAvatar: string
  entityId?: string
}

export interface DashboardOverviewResponse {
  kpis: {
    totalRevenue: KpiMetric
    totalUsers: KpiMetric
    conversionRate: KpiMetric
    averageOrderValue: KpiMetric
  }
  revenueByCategory: CategoryRevenue[]
  recentTransactions: Transaction[]
  topProducts: Product[]
  activityFeed: ActivityEvent[]
}

export type RevenueGranularity = 'daily' | 'weekly' | 'monthly'

export interface RevenuePoint {
  date: string
  label: string
  current: number
  previous: number
  orders: number
}

export interface DashboardRevenueResponse {
  granularity: RevenueGranularity
  points: RevenuePoint[]
  totalCurrent: number
  totalPrevious: number
}

export interface AnalyticsQueryParams {
  from?: string
  to?: string
  category?: ProductCategory | 'all'
  productId?: string | 'all'
}

export interface AnalyticsResponse {
  summary: {
    revenue: number
    previousRevenue: number
    newUsers: number
    previousNewUsers: number
    conversionRate: number
    previousConversionRate: number
    transactionsCount: number
  }
  revenueOverTime: Array<{ date: string; revenue: number; previousRevenue: number }>
  userGrowth: Array<{ date: string; totalUsers: number; newUsers: number; activeUsers: number }>
  conversionFunnel: Array<{ stage: string; users: number; rate: number }>
  trafficSources: Array<{ source: string; visitors: number; conversions: number; revenue: number; color: string }>
  geographicDistribution: Array<{ country: string; code: string; users: number; revenue: number; share: number }>
  productPerformance: Array<{
    id: string
    name: string
    category: ProductCategory
    sales: number
    revenue: number
    conversion: number
  }>
}

export interface UserDetailsResponse {
  user: User
  recentTransactions: Transaction[]
}

export interface UpdateTransactionPayload {
  status: TransactionStatus
  note?: string
}
