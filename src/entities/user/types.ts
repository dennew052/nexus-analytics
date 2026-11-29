export type UserRole = 'admin' | 'analyst' | 'editor' | 'viewer'
export type UserStatus = 'active' | 'inactive' | 'pending'

export interface User {
  id: string
  fullName: string
  email: string
  avatar: string
  role: UserRole
  status: UserStatus
  company: string
  country: string
  registeredAt: string
  lastActiveAt: string
  totalTransactions: number
  totalSpent: number
}

export interface CreateUserPayload {
  fullName: string
  email: string
  role: UserRole
  status: UserStatus
  company?: string
}

export interface UpdateUserPayload {
  fullName?: string
  email?: string
  role?: UserRole
  status?: UserStatus
  company?: string
}

export interface UsersQueryParams {
  page?: number
  pageSize?: number
  search?: string
  role?: UserRole | 'all'
  status?: UserStatus | 'all'
  sortBy?: 'fullName' | 'email' | 'role' | 'status' | 'registeredAt' | 'lastActiveAt' | 'totalSpent'
  sortOrder?: 'asc' | 'desc'
}
