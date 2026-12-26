import type {
  PaymentMethod,
  Transaction,
  TransactionStatus,
  TransactionsQueryParams,
} from '@/entities/transaction/types'
import { useSettingsStore } from '@/features/settings/model/settingsStore'
import {
  useTransactionsList,
  useUpdateTransactionStatus,
} from '@/features/transactions/api/useTransactionsQueries'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { downloadCSV, generateCSV } from '@/shared/lib/utils'
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DropdownItem,
  DropdownMenu,
  EmptyState,
  ErrorState,
  IconButton,
  Input,
  Pagination,
  SearchInput,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  toast,
} from '@/shared/ui'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { CheckCircle2, Download, Eye, MoreHorizontal, RotateCcw } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

const statusBadgeMap: Record<TransactionStatus, 'success' | 'warning' | 'danger' | 'info'> = {
  completed: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'info',
}

const paymentMethodLabels: Record<PaymentMethod, string> = {
  credit_card: 'Credit Card',
  stripe: 'Stripe',
  wire_transfer: 'Wire Transfer',
  paypal: 'PayPal',
}

const columnHelper = createColumnHelper<Transaction>()

export default function TransactionsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const defaultPageSize = useSettingsStore((s) => s.preferences.defaultPageSize)
  const { formatCurrency, formatDate } = useLocaleFormat()

  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput, 300)
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>('all')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const [sortBy, setSortBy] = useState<TransactionsQueryParams['sortBy']>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const [refundTarget, setRefundTarget] = useState<Transaction | null>(null)

  const queryParams: TransactionsQueryParams = {
    page,
    pageSize,
    search: debouncedSearch,
    status: statusFilter,
    from: fromDate || undefined,
    to: toDate || undefined,
    minAmount: minAmount ? Number(minAmount) : undefined,
    maxAmount: maxAmount ? Number(maxAmount) : undefined,
    sortBy,
    sortOrder,
  }

  const txQuery = useTransactionsList(queryParams)
  const updateStatus = useUpdateTransactionStatus()

  const transactions = txQuery.data?.data ?? []
  const total = txQuery.data?.total ?? 0

  const handleSort = useCallback(
    (field: TransactionsQueryParams['sortBy']) => {
      if (sortBy === field) {
        setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortBy(field)
        setSortOrder('desc')
      }
      setPage(1)
    },
    [sortBy],
  )

  const handleStatusChange = useCallback(
    async (tx: Transaction, nextStatus: TransactionStatus) => {
      try {
        await updateStatus.mutateAsync({
          id: tx.id,
          payload: { status: nextStatus, note: `Updated from transactions table to ${nextStatus}` },
        })
        toast.success(
          t('transactions.statusUpdated', 'Transaction updated'),
          `${tx.id} → ${nextStatus}`,
        )
      } catch {
        toast.error(t('errors.somethingWrong'))
      }
    },
    [updateStatus, t],
  )

  const columns = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: () => t('transactions.id', 'Transaction ID'),
        cell: (info) => (
          <button
            type="button"
            onClick={() => navigate(`/transactions/${info.getValue()}`)}
            className="font-mono text-xs font-semibold text-[var(--color-primary)] hover:underline"
          >
            {info.getValue()}
          </button>
        ),
      }),
      columnHelper.accessor('customerName', {
        header: () => t('transactions.customer', 'Customer'),
        cell: (info) => {
          const tx = info.row.original
          return (
            <div className="flex items-center gap-2.5">
              <Avatar name={tx.customerName} src={tx.customerAvatar} size="xs" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                  {tx.customerName}
                </p>
                <p className="text-xs text-[var(--text-muted)] truncate">{tx.customerEmail}</p>
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor('productName', {
        header: () => t('transactions.product', 'Product'),
        cell: (info) => (
          <span className="text-sm text-[var(--text-secondary)] truncate block max-w-[200px]">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('date', {
        header: () => t('transactions.date', 'Date'),
        cell: (info) => (
          <span className="text-sm text-[var(--text-muted)] whitespace-nowrap">
            {formatDate(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor('paymentMethod', {
        header: () => t('transactions.paymentMethod', 'Method'),
        cell: (info) => (
          <span className="text-xs font-medium text-[var(--text-secondary)] whitespace-nowrap">
            {t(`transactions.methods.${info.getValue()}`, paymentMethodLabels[info.getValue()])}
          </span>
        ),
      }),
      columnHelper.accessor('amount', {
        header: () => t('transactions.amount', 'Amount'),
        cell: (info) => (
          <span className="font-semibold text-[var(--text-primary)] whitespace-nowrap">
            {formatCurrency(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor('status', {
        header: () => t('transactions.status', 'Status'),
        cell: (info) => {
          const status = info.getValue()
          return (
            <Badge variant={statusBadgeMap[status]} dot size="sm">
              {t(`transactions.statuses.${status}`, status)}
            </Badge>
          )
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: () => <span className="sr-only">{t('common.actions')}</span>,
        cell: ({ row }) => {
          const tx = row.original
          return (
            <DropdownMenu
              align="right"
              trigger={
                <IconButton aria-label={`Actions for ${tx.id}`} size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </IconButton>
              }
            >
              <DropdownItem
                icon={<Eye className="w-4 h-4" />}
                onClick={() => navigate(`/transactions/${tx.id}`)}
              >
                {t('transactions.viewDetails', 'View details')}
              </DropdownItem>
              {tx.status === 'pending' && (
                <DropdownItem
                  icon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => void handleStatusChange(tx, 'completed')}
                >
                  {t('transactions.markCompleted', 'Mark as completed')}
                </DropdownItem>
              )}
              {tx.status === 'completed' && (
                <DropdownItem
                  variant="danger"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={() => setRefundTarget(tx)}
                >
                  {t('transactions.issueRefund', 'Issue refund')}
                </DropdownItem>
              )}
            </DropdownMenu>
          )
        },
      }),
    ],
    [t, navigate, formatCurrency, formatDate, handleStatusChange],
  )

  const table = useReactTable({
    data: transactions,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const hasActiveFilters = Boolean(
    searchInput || statusFilter !== 'all' || fromDate || toDate || minAmount || maxAmount,
  )

  const handleResetFilters = () => {
    setSearchInput('')
    setStatusFilter('all')
    setFromDate('')
    setToDate('')
    setMinAmount('')
    setMaxAmount('')
    setPage(1)
  }

  const handleExportCsv = () => {
    if (transactions.length === 0) return
    const rows = transactions.map((tx) => ({
      id: tx.id,
      customer: tx.customerName,
      email: tx.customerEmail,
      product: tx.productName,
      date: tx.date.slice(0, 10),
      paymentMethod: tx.paymentMethod,
      amount: tx.amount,
      status: tx.status,
    }))
    const csv = generateCSV(rows)
    downloadCSV(csv, `nexus-transactions-page-${page}.csv`)
    toast.success(t('transactions.exportSuccess', 'Transactions exported to CSV'))
  }

  const handleConfirmRefund = async () => {
    if (!refundTarget) return
    await handleStatusChange(refundTarget, 'refunded')
    setRefundTarget(null)
  }

  const sortableColumns: Record<string, TransactionsQueryParams['sortBy']> = {
    id: 'id',
    customerName: 'customerName',
    date: 'date',
    amount: 'amount',
    status: 'status',
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('transactions.title', 'Transactions')}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {t('transactions.subtitle', 'Monitor payments, refunds, order items and status history')}
          </p>
        </div>

        <Button
          variant="outline"
          leftIcon={<Download className="w-4 h-4" />}
          onClick={handleExportCsv}
          disabled={transactions.length === 0}
        >
          {t('common.exportCsv')}
        </Button>
      </div>

      {/* Filters Toolbar */}
      <Card padding="sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="lg:col-span-2">
            <SearchInput
              placeholder={t('transactions.searchPlaceholder', 'Search ID, customer or product...')}
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(1)
              }}
              onClear={() => {
                setSearchInput('')
                setPage(1)
              }}
            />
          </div>

          <Select
            aria-label={t('transactions.status', 'Status')}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as TransactionStatus | 'all')
              setPage(1)
            }}
            options={[
              { value: 'all', label: `${t('transactions.status', 'Status')}: ${t('common.all')}` },
              { value: 'completed', label: t('transactions.statuses.completed', 'Completed') },
              { value: 'pending', label: t('transactions.statuses.pending', 'Pending') },
              { value: 'failed', label: t('transactions.statuses.failed', 'Failed') },
              { value: 'refunded', label: t('transactions.statuses.refunded', 'Refunded') },
            ]}
          />

          <Input
            type="date"
            aria-label={t('common.from')}
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value)
              setPage(1)
            }}
          />

          <Input
            type="date"
            aria-label={t('common.to')}
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value)
              setPage(1)
            }}
          />

          <div className="grid grid-cols-2 gap-2 min-w-0">
            <Input
              type="number"
              placeholder={t('transactions.minAmount', 'Min $')}
              value={minAmount}
              onChange={(e) => {
                setMinAmount(e.target.value)
                setPage(1)
              }}
            />
            <Input
              type="number"
              placeholder={t('transactions.maxAmount', 'Max $')}
              value={maxAmount}
              onChange={(e) => {
                setMaxAmount(e.target.value)
                setPage(1)
              }}
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 pt-3 border-t border-[var(--border-muted)] flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleResetFilters}
            >
              {t('common.resetFilters')}
            </Button>
          </div>
        )}
      </Card>

      {/* Table */}
      <Card padding="none">
        {txQuery.isError ? (
          <ErrorState onRetry={() => txQuery.refetch()} />
        ) : txQuery.isLoading ? (
          <div className="p-5">
            <TableSkeleton rows={pageSize} />
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            title={t('transactions.emptyTitle', 'No transactions found')}
            description={t('transactions.emptyDesc', 'No orders match the selected filters.')}
            action={{ label: t('common.resetFilters'), onClick: handleResetFilters }}
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id} hover={false}>
                    {hg.headers.map((header) => {
                      const sortField = sortableColumns[header.id]
                      return (
                        <TableHead
                          key={header.id}
                          sortable={Boolean(sortField)}
                          sorted={sortField && sortBy === sortField ? sortOrder : false}
                          onSort={sortField ? () => handleSort(sortField) : undefined}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="p-4 border-t border-[var(--border-muted)]">
              <Pagination
                page={page}
                pageSize={pageSize}
                total={total}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
              />
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        onConfirm={() => void handleConfirmRefund()}
        title={t('transactions.refundTitle', 'Issue refund')}
        description={
          refundTarget
            ? `${t('transactions.refundConfirm', 'Confirm full refund for')} ${refundTarget.id} (${formatCurrency(refundTarget.amount)})?`
            : ''
        }
        confirmLabel={t('transactions.issueRefund', 'Issue refund')}
        cancelLabel={t('common.cancel')}
        loading={updateStatus.isPending}
      />
    </div>
  )
}
