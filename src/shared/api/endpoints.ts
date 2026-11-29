import type { Product } from '@/entities/product/types'
import type { Transaction, TransactionsQueryParams } from '@/entities/transaction/types'
import type {
  CreateUserPayload,
  UpdateUserPayload,
  User,
  UsersQueryParams,
} from '@/entities/user/types'
import { apiRequest } from './client'
import type {
  ActivityEvent,
  AnalyticsQueryParams,
  AnalyticsResponse,
  DashboardOverviewResponse,
  DashboardRevenueResponse,
  PaginatedResponse,
  RevenueGranularity,
  UpdateTransactionPayload,
  UserDetailsResponse,
} from './types'

export const api = {
  dashboard: {
    getOverview: (params: { from?: string; to?: string }, signal?: AbortSignal) =>
      apiRequest<DashboardOverviewResponse>('/api/dashboard/overview', { params, signal }),
    getRevenue: (
      params: { from?: string; to?: string; granularity: RevenueGranularity },
      signal?: AbortSignal,
    ) => apiRequest<DashboardRevenueResponse>('/api/dashboard/revenue', { params, signal }),
    getActivity: (signal?: AbortSignal) => apiRequest<ActivityEvent[]>('/api/activity', { signal }),
  },
  analytics: {
    getAnalytics: (params: AnalyticsQueryParams, signal?: AbortSignal) =>
      apiRequest<AnalyticsResponse>('/api/analytics', {
        params: params as Record<string, string | undefined>,
        signal,
      }),
    getProducts: (signal?: AbortSignal) => apiRequest<Product[]>('/api/products', { signal }),
  },
  users: {
    list: (params: UsersQueryParams, signal?: AbortSignal) =>
      apiRequest<PaginatedResponse<User>>('/api/users', {
        params: params as Record<string, string | number | undefined>,
        signal,
      }),
    getById: (id: string, signal?: AbortSignal) =>
      apiRequest<UserDetailsResponse>(`/api/users/${id}`, { signal }),
    create: (payload: CreateUserPayload) =>
      apiRequest<User>('/api/users', { method: 'POST', body: payload }),
    update: (id: string, payload: UpdateUserPayload) =>
      apiRequest<User>(`/api/users/${id}`, { method: 'PATCH', body: payload }),
    remove: (id: string) =>
      apiRequest<{ deleted: boolean; id: string }>(`/api/users/${id}`, { method: 'DELETE' }),
    bulkDelete: (ids: string[]) =>
      apiRequest<{ deletedCount: number }>('/api/users/bulk-delete', {
        method: 'POST',
        body: { ids },
      }),
  },
  transactions: {
    list: (params: TransactionsQueryParams, signal?: AbortSignal) =>
      apiRequest<PaginatedResponse<Transaction>>('/api/transactions', {
        params: params as Record<string, string | number | undefined>,
        signal,
      }),
    getById: (id: string, signal?: AbortSignal) =>
      apiRequest<Transaction>(`/api/transactions/${id}`, { signal }),
    updateStatus: (id: string, payload: UpdateTransactionPayload) =>
      apiRequest<Transaction>(`/api/transactions/${id}`, { method: 'PATCH', body: payload }),
  },
}
