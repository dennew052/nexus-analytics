import type { PaymentMethod, TransactionStatus } from '@/entities/transaction/types'
import {
  useTransactionDetails,
  useUpdateTransactionStatus,
} from '@/features/transactions/api/useTransactionsQueries'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  CardSkeleton,
  ConfirmDialog,
  ErrorState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  toast,
} from '@/shared/ui'
import { ArrowLeft, CheckCircle2, CreditCard, RotateCcw, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'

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

export default function TransactionDetailsPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { formatCurrency, formatDateTime } = useLocaleFormat()
  const [confirmAction, setConfirmAction] = useState<TransactionStatus | null>(null)

  const txQuery = useTransactionDetails(id)
  const updateStatus = useUpdateTransactionStatus()

  const handleStatusUpdate = async (status: TransactionStatus) => {
    try {
      await updateStatus.mutateAsync({
        id,
        payload: { status, note: `Status manually changed to ${status}` },
      })
      toast.success(t('transactions.statusUpdated', 'Transaction updated'), `${id} → ${status}`)
      setConfirmAction(null)
    } catch {
      toast.error(t('errors.somethingWrong'))
    }
  }

  if (txQuery.isLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <TableSkeleton rows={4} />
      </div>
    )
  }

  if (txQuery.isError || !txQuery.data) {
    return (
      <Card>
        <ErrorState
          title={t('transactions.notFound', 'Transaction not found')}
          description={t('transactions.notFoundDesc', 'Could not load transaction details.')}
          onRetry={() => txQuery.refetch()}
        />
      </Card>
    )
  }

  const tx = txQuery.data

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Button
          variant="ghost"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/transactions')}
        >
          {t('transactions.backToList', 'Back to Transactions')}
        </Button>

        <div className="flex items-center gap-2 flex-wrap">
          {tx.status === 'pending' && (
            <>
              <Button
                variant="success"
                size="sm"
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => setConfirmAction('completed')}
              >
                {t('transactions.markCompleted', 'Mark as completed')}
              </Button>
              <Button
                variant="danger"
                size="sm"
                leftIcon={<XCircle className="w-4 h-4" />}
                onClick={() => setConfirmAction('failed')}
              >
                {t('transactions.markFailed', 'Mark as failed')}
              </Button>
            </>
          )}
          {tx.status === 'completed' && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="w-4 h-4" />}
              onClick={() => setConfirmAction('refunded')}
            >
              {t('transactions.issueRefund', 'Issue refund')}
            </Button>
          )}
        </div>
      </div>

      {/* Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-muted)]">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold font-mono text-[var(--text-primary)]">{tx.id}</h1>
                <Badge variant={statusBadgeMap[tx.status]} dot>
                  {t(`transactions.statuses.${tx.status}`, tx.status)}
                </Badge>
              </div>
              <p className="text-sm text-[var(--text-muted)] mt-1">{formatDateTime(tx.date)}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-[var(--text-muted)]">{t('transactions.totalAmount', 'Total Amount')}</p>
              <p className="text-2xl font-bold text-[var(--text-primary)]">
                {formatCurrency(tx.amount)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                {t('transactions.customerInfo', 'Customer')}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/users/${tx.userId}`)}
                className="flex items-center gap-3 text-left group"
              >
                <Avatar name={tx.customerName} src={tx.customerAvatar} size="md" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--color-primary)]">
                    {tx.customerName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{tx.customerEmail}</p>
                </div>
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                {t('transactions.paymentMethod', 'Payment Method')}
              </p>
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                <CreditCard className="w-4 h-4 text-[var(--text-muted)]" />
                <span>
                  {t(`transactions.methods.${tx.paymentMethod}`, paymentMethodLabels[tx.paymentMethod])}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Status History */}
        <Card>
          <CardHeader title={t('transactions.statusHistory', 'Status History')} />
          <div className="space-y-4">
            {tx.statusHistory.map((entry, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-primary)] mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant={statusBadgeMap[entry.status]} size="sm">
                      {t(`transactions.statuses.${entry.status}`, entry.status)}
                    </Badge>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">{entry.note}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Order Items */}
      <Card padding="none">
        <div className="p-5 pb-0">
          <CardHeader title={t('transactions.orderItems', 'Order Items')} />
        </div>
        <Table>
          <TableHeader>
            <TableRow hover={false}>
              <TableHead>{t('transactions.product', 'Product')}</TableHead>
              <TableHead>{t('transactions.category', 'Category')}</TableHead>
              <TableHead>{t('transactions.unitPrice', 'Unit Price')}</TableHead>
              <TableHead>{t('transactions.qty', 'Qty')}</TableHead>
              <TableHead>{t('transactions.subtotal', 'Subtotal')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tx.items.map((item) => (
              <TableRow key={item.productId} hover={false}>
                <TableCell className="font-medium">{item.productName}</TableCell>
                <TableCell>
                  <Badge variant="muted" size="sm">
                    {item.category}
                  </Badge>
                </TableCell>
                <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell className="font-semibold">{formatCurrency(item.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => confirmAction && void handleStatusUpdate(confirmAction)}
        title={t('transactions.confirmStatusTitle', 'Update transaction status')}
        description={`${t('transactions.confirmStatusDesc', 'Change status of')} ${tx.id} → ${confirmAction ?? ''}?`}
        variant={confirmAction === 'completed' ? 'primary' : 'danger'}
        confirmLabel={t('common.confirm')}
        cancelLabel={t('common.cancel')}
        loading={updateStatus.isPending}
      />
    </div>
  )
}
