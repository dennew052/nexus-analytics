import type { Transaction, TransactionStatus } from '@/entities/transaction/types'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/shared/ui'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

const statusBadgeVariant: Record<TransactionStatus, 'success' | 'warning' | 'danger' | 'info'> = {
  completed: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'info',
}

interface RecentTransactionsWidgetProps {
  transactions?: Transaction[]
  isLoading: boolean
}

export function RecentTransactionsWidget({
  transactions,
  isLoading,
}: RecentTransactionsWidgetProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { formatCurrency, formatDate } = useLocaleFormat()

  return (
    <Card className="flex flex-col">
      <CardHeader
        title={t('overview.recentTransactions', 'Recent Transactions')}
        description={t('overview.recentTransactionsDesc', 'Latest customer payments and orders')}
        actions={
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => navigate('/transactions')}
          >
            {t('overview.viewAll', 'View all')}
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : !transactions || transactions.length === 0 ? (
        <EmptyState title={t('common.noData')} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow hover={false}>
              <TableHead>{t('transactions.id', 'Transaction ID')}</TableHead>
              <TableHead>{t('transactions.customer', 'Customer')}</TableHead>
              <TableHead>{t('transactions.date', 'Date')}</TableHead>
              <TableHead>{t('transactions.amount', 'Amount')}</TableHead>
              <TableHead>{t('transactions.status', 'Status')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => (
              <TableRow
                key={tx.id}
                onClick={() => navigate(`/transactions/${tx.id}`)}
                className="cursor-pointer"
              >
                <TableCell className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {tx.id}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={tx.customerName} src={tx.customerAvatar} size="xs" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {tx.customerName}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {tx.customerEmail}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-[var(--text-muted)] whitespace-nowrap">
                  {formatDate(tx.date, 'short')}
                </TableCell>
                <TableCell className="font-semibold whitespace-nowrap">
                  {formatCurrency(tx.amount)}
                </TableCell>
                <TableCell>
                  <Badge variant={statusBadgeVariant[tx.status]} dot>
                    {t(`transactions.statuses.${tx.status}`, tx.status)}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  )
}
