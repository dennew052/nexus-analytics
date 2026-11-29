import type { TransactionsQueryParams } from '@/entities/transaction/types'
import { api } from '@/shared/api/endpoints'
import type { UpdateTransactionPayload } from '@/shared/api/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const transactionsKeys = {
  all: ['transactions'] as const,
  list: (params: TransactionsQueryParams) => [...transactionsKeys.all, 'list', params] as const,
  detail: (id: string) => [...transactionsKeys.all, 'detail', id] as const,
}

export function useTransactionsList(params: TransactionsQueryParams) {
  return useQuery({
    queryKey: transactionsKeys.list(params),
    queryFn: ({ signal }) => api.transactions.list(params, signal),
    placeholderData: (prev) => prev,
  })
}

export function useTransactionDetails(id: string) {
  return useQuery({
    queryKey: transactionsKeys.detail(id),
    queryFn: ({ signal }) => api.transactions.getById(id, signal),
    enabled: Boolean(id),
  })
}

export function useUpdateTransactionStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTransactionPayload }) =>
      api.transactions.updateStatus(id, payload),
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({ queryKey: transactionsKeys.all })
      void qc.invalidateQueries({ queryKey: transactionsKeys.detail(vars.id) })
      void qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
