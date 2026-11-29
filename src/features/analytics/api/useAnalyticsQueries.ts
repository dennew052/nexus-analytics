import { api } from '@/shared/api/endpoints'
import type { AnalyticsQueryParams } from '@/shared/api/types'
import { useQuery } from '@tanstack/react-query'

export const analyticsKeys = {
  all: ['analytics'] as const,
  data: (params: AnalyticsQueryParams) => [...analyticsKeys.all, 'data', params] as const,
  products: () => [...analyticsKeys.all, 'products'] as const,
}

export function useAnalyticsData(params: AnalyticsQueryParams) {
  return useQuery({
    queryKey: analyticsKeys.data(params),
    queryFn: ({ signal }) => api.analytics.getAnalytics(params, signal),
  })
}

export function useProductsList() {
  return useQuery({
    queryKey: analyticsKeys.products(),
    queryFn: ({ signal }) => api.analytics.getProducts(signal),
    staleTime: 5 * 60 * 1000,
  })
}
