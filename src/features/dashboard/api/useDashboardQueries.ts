import { api } from '@/shared/api/endpoints'
import type { RevenueGranularity } from '@/shared/api/types'
import { useQuery } from '@tanstack/react-query'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  overview: (from: string, to: string) => [...dashboardKeys.all, 'overview', from, to] as const,
  revenue: (from: string, to: string, granularity: RevenueGranularity) =>
    [...dashboardKeys.all, 'revenue', from, to, granularity] as const,
}

export function useDashboardOverview(from: string, to: string) {
  return useQuery({
    queryKey: dashboardKeys.overview(from, to),
    queryFn: ({ signal }) => api.dashboard.getOverview({ from, to }, signal),
  })
}

export function useDashboardRevenue(from: string, to: string, granularity: RevenueGranularity) {
  return useQuery({
    queryKey: dashboardKeys.revenue(from, to, granularity),
    queryFn: ({ signal }) => api.dashboard.getRevenue({ from, to, granularity }, signal),
  })
}
