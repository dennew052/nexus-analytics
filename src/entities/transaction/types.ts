export type TransactionStatus = 'completed' | 'pending' | 'failed' | 'refunded'
export type PaymentMethod = 'credit_card' | 'wire_transfer' | 'stripe' | 'paypal'

export interface TransactionItem {
  productId: string
  productName: string
  category: string
  quantity: number
  unitPrice: number
  total: number
}

export interface StatusHistoryEntry {
  status: TransactionStatus
  timestamp: string
  note: string
}

export interface Transaction {
  id: string
  userId: string
  customerName: string
  customerEmail: string
  customerAvatar: string
  productId: string
  productName: string
  category: string
  date: string
  paymentMethod: PaymentMethod
  amount: number
  status: TransactionStatus
  items: TransactionItem[]
  statusHistory: StatusHistoryEntry[]
}

export interface TransactionsQueryParams {
  page?: number
  pageSize?: number
  search?: string
  status?: TransactionStatus | 'all'
  from?: string
  to?: string
  minAmount?: number
  maxAmount?: number
  sortBy?: 'id' | 'customerName' | 'date' | 'amount' | 'status'
  sortOrder?: 'asc' | 'desc'
}
