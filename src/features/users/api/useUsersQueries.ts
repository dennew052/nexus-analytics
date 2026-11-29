import type {
  CreateUserPayload,
  UpdateUserPayload,
  UsersQueryParams,
} from '@/entities/user/types'
import { api } from '@/shared/api/endpoints'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const usersKeys = {
  all: ['users'] as const,
  list: (params: UsersQueryParams) => [...usersKeys.all, 'list', params] as const,
  detail: (id: string) => [...usersKeys.all, 'detail', id] as const,
}

export function useUsersList(params: UsersQueryParams) {
  return useQuery({
    queryKey: usersKeys.list(params),
    queryFn: ({ signal }) => api.users.list(params, signal),
    placeholderData: (prev) => prev,
  })
}

export function useUserDetails(id: string) {
  return useQuery({
    queryKey: usersKeys.detail(id),
    queryFn: ({ signal }) => api.users.getById(id, signal),
    enabled: Boolean(id),
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => api.users.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: usersKeys.all })
      void qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      api.users.update(id, payload),
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({ queryKey: usersKeys.all })
      void qc.invalidateQueries({ queryKey: usersKeys.detail(vars.id) })
    },
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.users.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: usersKeys.all })
      void qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useBulkDeleteUsers() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (ids: string[]) => api.users.bulkDelete(ids),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: usersKeys.all })
      void qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
