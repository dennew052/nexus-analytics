import type { TransactionStatus } from '@/entities/transaction/types'
import type { UserRole, UserStatus } from '@/entities/user/types'
import { useUpdateUser, useUserDetails } from '@/features/users/api/useUsersQueries'
import type { UserFormValues } from '@/features/users/model/userSchema'
import { UserFormModal } from '@/features/users/ui/UserFormModal'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  CardSkeleton,
  EmptyState,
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
import { ArrowLeft, Building2, Calendar, Clock, Edit2, Globe, Mail } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'

const statusBadgeMap: Record<UserStatus, 'success' | 'warning' | 'muted'> = {
  active: 'success',
  pending: 'warning',
  inactive: 'muted',
}

const roleBadgeMap: Record<UserRole, 'primary' | 'info' | 'default' | 'muted'> = {
  admin: 'primary',
  analyst: 'info',
  editor: 'default',
  viewer: 'muted',
}

const txStatusBadgeMap: Record<TransactionStatus, 'success' | 'warning' | 'danger' | 'info'> = {
  completed: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'info',
}

export default function UserDetailsPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { formatCurrency, formatDate, formatRelativeTime } = useLocaleFormat()
  const [editOpen, setEditOpen] = useState(false)

  const detailsQuery = useUserDetails(id)
  const updateUser = useUpdateUser()

  const handleUpdate = async (values: UserFormValues) => {
    try {
      await updateUser.mutateAsync({ id, payload: values })
      toast.success(t('users.updatedToast', 'User updated'), values.fullName)
      setEditOpen(false)
    } catch {
      toast.error(t('errors.somethingWrong'))
    }
  }

  if (detailsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  if (detailsQuery.isError || !detailsQuery.data) {
    return (
      <Card>
        <ErrorState
          title={t('users.notFound', 'User not found')}
          description={t('users.notFoundDesc', 'The requested user profile could not be loaded.')}
          onRetry={() => detailsQuery.refetch()}
        />
      </Card>
    )
  }

  const { user, recentTransactions } = detailsQuery.data

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Button
          variant="ghost"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/users')}
        >
          {t('users.backToList', 'Back to Users')}
        </Button>

        <Button
          variant="outline"
          leftIcon={<Edit2 className="w-4 h-4" />}
          onClick={() => setEditOpen(true)}
        >
          {t('common.edit')}
        </Button>
      </div>

      {/* Profile Header Card */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Avatar name={user.fullName} src={user.avatar} size="xl" />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-[var(--text-primary)]">{user.fullName}</h1>
                <Badge variant={roleBadgeMap[user.role]}>
                  {t(`users.roles.${user.role}`, user.role)}
                </Badge>
                <Badge variant={statusBadgeMap[user.status]} dot>
                  {t(`users.statuses.${user.status}`, user.status)}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-2 text-sm text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> {user.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" /> {user.company}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> {user.country}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-[var(--border-muted)]">
            <div>
              <p className="text-xs text-[var(--text-muted)]">{t('users.totalSpent', 'Total Spent')}</p>
              <p className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                {formatCurrency(user.totalSpent)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">{t('users.transactionsCount', 'Transactions')}</p>
              <p className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                {user.totalTransactions}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {t('users.registered', 'Registered')}
              </p>
              <p className="text-sm font-medium text-[var(--text-primary)] mt-1">
                {formatDate(user.registeredAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> {t('users.lastActive', 'Last Active')}
              </p>
              <p className="text-sm font-medium text-[var(--text-primary)] mt-1">
                {formatRelativeTime(user.lastActiveAt)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* User Transactions History */}
      <Card padding="none">
        <div className="p-5 pb-0">
          <CardHeader
            title={t('users.transactionHistory', 'Transaction History')}
            description={t('users.transactionHistoryDesc', 'All orders and payments associated with this user')}
          />
        </div>

        {recentTransactions.length === 0 ? (
          <EmptyState
            title={t('users.noTransactions', 'No transactions yet')}
            description={t('users.noTransactionsDesc', 'This user has not made any purchases yet.')}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow hover={false}>
                <TableHead>{t('transactions.id', 'Transaction ID')}</TableHead>
                <TableHead>{t('transactions.product', 'Product')}</TableHead>
                <TableHead>{t('transactions.date', 'Date')}</TableHead>
                <TableHead>{t('transactions.amount', 'Amount')}</TableHead>
                <TableHead>{t('transactions.status', 'Status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((tx) => (
                <TableRow
                  key={tx.id}
                  onClick={() => navigate(`/transactions/${tx.id}`)}
                  className="cursor-pointer"
                >
                  <TableCell className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                    {tx.id}
                  </TableCell>
                  <TableCell className="font-medium">{tx.productName}</TableCell>
                  <TableCell className="text-sm text-[var(--text-muted)]">
                    {formatDate(tx.date)}
                  </TableCell>
                  <TableCell className="font-semibold">{formatCurrency(tx.amount)}</TableCell>
                  <TableCell>
                    <Badge variant={txStatusBadgeMap[tx.status]} dot size="sm">
                      {t(`transactions.statuses.${tx.status}`, tx.status)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <UserFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdate}
        user={user}
        loading={updateUser.isPending}
      />
    </div>
  )
}
