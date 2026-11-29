import type { User, UserRole, UserStatus, UsersQueryParams } from '@/entities/user/types'
import { useSettingsStore } from '@/features/settings/model/settingsStore'
import {
  useBulkDeleteUsers,
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
  useUsersList,
} from '@/features/users/api/useUsersQueries'
import type { UserFormValues } from '@/features/users/model/userSchema'
import { UserFormModal } from '@/features/users/ui/UserFormModal'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { downloadCSV, generateCSV } from '@/shared/lib/utils'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
  EmptyState,
  ErrorState,
  IconButton,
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
  type RowSelectionState,
} from '@tanstack/react-table'
import {
  Download,
  Edit2,
  Eye,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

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

const columnHelper = createColumnHelper<User>()

export default function UsersPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const defaultPageSize = useSettingsStore((s) => s.preferences.defaultPageSize)
  const { formatDate, formatRelativeTime } = useLocaleFormat()

  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput, 300)
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<UserStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const [sortBy, setSortBy] = useState<UsersQueryParams['sortBy']>('registeredAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  // Modals state
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deletingUser, setDeletingUser] = useState<User | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const queryParams: UsersQueryParams = {
    page,
    pageSize,
    search: debouncedSearch,
    role: roleFilter,
    status: statusFilter,
    sortBy,
    sortOrder,
  }

  const usersQuery = useUsersList(queryParams)
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()
  const bulkDelete = useBulkDeleteUsers()

  const users = usersQuery.data?.data ?? []
  const total = usersQuery.data?.total ?? 0

  const handleSort = useCallback(
    (field: UsersQueryParams['sortBy']) => {
      if (sortBy === field) {
        setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortBy(field)
        setSortOrder('asc')
      }
      setPage(1)
    },
    [sortBy],
  )

  const handleStatusToggle = useCallback(
    async (user: User, nextStatus: UserStatus) => {
      try {
        await updateUser.mutateAsync({ id: user.id, payload: { status: nextStatus } })
        toast.success(
          t('users.statusUpdated', 'User status updated'),
          `${user.fullName} → ${nextStatus}`,
        )
      } catch {
        toast.error(t('errors.somethingWrong'))
      }
    },
    [updateUser, t],
  )

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            aria-label={t('users.selectAll', 'Select all users')}
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.fullName}`}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      }),
      columnHelper.accessor('fullName', {
        header: () => t('users.user', 'User'),
        cell: (info) => {
          const u = info.row.original
          return (
            <button
              type="button"
              onClick={() => navigate(`/users/${u.id}`)}
              className="flex items-center gap-3 text-left group"
            >
              <Avatar name={u.fullName} src={u.avatar} size="sm" />
              <div className="min-w-0">
                <p className="font-medium text-[var(--text-primary)] group-hover:text-[var(--color-primary)] transition-colors truncate">
                  {u.fullName}
                </p>
                <p className="text-xs text-[var(--text-muted)] truncate">{u.company}</p>
              </div>
            </button>
          )
        },
      }),
      columnHelper.accessor('email', {
        header: () => t('users.email', 'Email'),
        cell: (info) => (
          <span className="text-sm text-[var(--text-secondary)]">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('role', {
        header: () => t('users.role', 'Role'),
        cell: (info) => {
          const role = info.getValue()
          return (
            <Badge variant={roleBadgeMap[role]} size="sm">
              {t(`users.roles.${role}`, role)}
            </Badge>
          )
        },
      }),
      columnHelper.accessor('status', {
        header: () => t('users.status', 'Status'),
        cell: (info) => {
          const status = info.getValue()
          return (
            <Badge variant={statusBadgeMap[status]} dot size="sm">
              {t(`users.statuses.${status}`, status)}
            </Badge>
          )
        },
      }),
      columnHelper.accessor('registeredAt', {
        header: () => t('users.registered', 'Registered'),
        cell: (info) => (
          <span className="text-sm text-[var(--text-muted)] whitespace-nowrap">
            {formatDate(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor('lastActiveAt', {
        header: () => t('users.lastActive', 'Last Active'),
        cell: (info) => (
          <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">
            {formatRelativeTime(info.getValue())}
          </span>
        ),
      }),
      columnHelper.display({
        id: 'actions',
        header: () => <span className="sr-only">{t('common.actions')}</span>,
        cell: ({ row }) => {
          const u = row.original
          return (
            <DropdownMenu
              align="right"
              trigger={
                <IconButton aria-label={`Actions for ${u.fullName}`} size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </IconButton>
              }
            >
              <DropdownItem icon={<Eye className="w-4 h-4" />} onClick={() => navigate(`/users/${u.id}`)}>
                {t('common.view')}
              </DropdownItem>
              <DropdownItem
                icon={<Edit2 className="w-4 h-4" />}
                onClick={() => {
                  setEditingUser(u)
                  setFormOpen(true)
                }}
              >
                {t('common.edit')}
              </DropdownItem>
              {u.status !== 'active' ? (
                <DropdownItem
                  icon={<UserCheck className="w-4 h-4" />}
                  onClick={() => void handleStatusToggle(u, 'active')}
                >
                  {t('users.activate', 'Activate')}
                </DropdownItem>
              ) : (
                <DropdownItem
                  icon={<UserX className="w-4 h-4" />}
                  onClick={() => void handleStatusToggle(u, 'inactive')}
                >
                  {t('users.deactivate', 'Deactivate')}
                </DropdownItem>
              )}
              <DropdownSeparator />
              <DropdownItem
                variant="danger"
                icon={<Trash2 className="w-4 h-4" />}
                onClick={() => setDeletingUser(u)}
              >
                {t('common.delete')}
              </DropdownItem>
            </DropdownMenu>
          )
        },
      }),
    ],
    [t, navigate, formatDate, formatRelativeTime, handleStatusToggle],
  )

  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    onRowSelectionChange: setRowSelection,
    state: { rowSelection },
  })

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k])

  const handleFormSubmit = async (values: UserFormValues) => {
    try {
      if (editingUser) {
        await updateUser.mutateAsync({ id: editingUser.id, payload: values })
        toast.success(t('users.updatedToast', 'User updated'), values.fullName)
      } else {
        await createUser.mutateAsync(values)
        toast.success(t('users.createdToast', 'User created'), values.fullName)
      }
      setFormOpen(false)
      setEditingUser(null)
    } catch {
      toast.error(t('errors.somethingWrong'))
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingUser) return
    try {
      await deleteUser.mutateAsync(deletingUser.id)
      toast.success(t('users.deletedToast', 'User deleted'), deletingUser.fullName)
      setDeletingUser(null)
    } catch {
      toast.error(t('errors.somethingWrong'))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return
    try {
      await bulkDelete.mutateAsync(selectedIds)
      toast.success(
        t('users.bulkDeletedToast', 'Users deleted'),
        `${selectedIds.length} ${t('users.selectedRemoved', 'users removed')}`,
      )
      setRowSelection({})
      setBulkDeleteOpen(false)
    } catch {
      toast.error(t('errors.somethingWrong'))
    }
  }

  const handleExportCsv = () => {
    if (users.length === 0) return
    const rows = users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      status: u.status,
      company: u.company,
      registeredAt: u.registeredAt.slice(0, 10),
      totalTransactions: u.totalTransactions,
      totalSpent: u.totalSpent,
    }))
    const csv = generateCSV(rows)
    downloadCSV(csv, `nexus-users-page-${page}.csv`)
    toast.success(t('users.exportSuccess', 'Users exported to CSV'))
  }

  const handleResetFilters = () => {
    setSearchInput('')
    setRoleFilter('all')
    setStatusFilter('all')
    setPage(1)
  }

  const sortableColumns: Record<string, UsersQueryParams['sortBy']> = {
    fullName: 'fullName',
    email: 'email',
    role: 'role',
    status: 'status',
    registeredAt: 'registeredAt',
    lastActiveAt: 'lastActiveAt',
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('users.title', 'Users')}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {t('users.subtitle', 'Manage team members, roles, permissions and account status')}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="outline"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportCsv}
            disabled={users.length === 0}
          >
            {t('common.exportCsv')}
          </Button>
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingUser(null)
              setFormOpen(true)
            }}
          >
            {t('users.addUser', 'Add User')}
          </Button>
        </div>
      </div>

      {/* Filters & Bulk Actions */}
      <Card padding="sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="w-full sm:w-72">
              <SearchInput
                placeholder={t('users.searchPlaceholder', 'Search by name, email or company...')}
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
              aria-label={t('users.role', 'Role')}
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as UserRole | 'all')
                setPage(1)
              }}
              options={[
                { value: 'all', label: `${t('users.role', 'Role')}: ${t('common.all')}` },
                { value: 'admin', label: t('users.roles.admin', 'Admin') },
                { value: 'analyst', label: t('users.roles.analyst', 'Analyst') },
                { value: 'editor', label: t('users.roles.editor', 'Editor') },
                { value: 'viewer', label: t('users.roles.viewer', 'Viewer') },
              ]}
            />

            <Select
              aria-label={t('users.status', 'Status')}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as UserStatus | 'all')
                setPage(1)
              }}
              options={[
                { value: 'all', label: `${t('users.status', 'Status')}: ${t('common.all')}` },
                { value: 'active', label: t('users.statuses.active', 'Active') },
                { value: 'pending', label: t('users.statuses.pending', 'Pending') },
                { value: 'inactive', label: t('users.statuses.inactive', 'Inactive') },
              ]}
            />

            {(searchInput || roleFilter !== 'all' || statusFilter !== 'all') && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={handleResetFilters}
              >
                {t('common.resetFilters')}
              </Button>
            )}
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 bg-[var(--color-primary-subtle)] px-3 py-1.5 rounded-[var(--radius-md)]">
              <span className="text-xs font-semibold text-[var(--color-primary)]">
                {selectedIds.length} {t('users.selected', 'selected')}
              </span>
              <Button
                variant="danger"
                size="xs"
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => setBulkDeleteOpen(true)}
              >
                {t('common.delete')}
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Table */}
      <Card padding="none">
        {usersQuery.isError ? (
          <ErrorState onRetry={() => usersQuery.refetch()} />
        ) : usersQuery.isLoading ? (
          <div className="p-5">
            <TableSkeleton rows={pageSize} />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            title={t('users.emptyTitle', 'No users found')}
            description={t('users.emptyDesc', 'Try adjusting your search or filter criteria, or add a new user.')}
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
                  <TableRow key={row.id} selected={row.getIsSelected()}>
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
                onPageChange={(p) => {
                  setPage(p)
                  setRowSelection({})
                }}
                onPageSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                  setRowSelection({})
                }}
              />
            </div>
          </>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <UserFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingUser(null)
        }}
        onSubmit={handleFormSubmit}
        user={editingUser}
        loading={createUser.isPending || updateUser.isPending}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => void handleConfirmDelete()}
        title={t('users.deleteTitle', 'Delete user')}
        description={
          deletingUser
            ? `${t('users.deleteConfirm', 'Are you sure you want to delete')} ${deletingUser.fullName}?`
            : ''
        }
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        loading={deleteUser.isPending}
      />

      {/* Bulk Delete Confirm */}
      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={() => void handleBulkDelete()}
        title={t('users.bulkDeleteTitle', 'Delete selected users')}
        description={`${t('users.bulkDeleteConfirm', 'Are you sure you want to delete')} ${selectedIds.length} ${t('users.selectedUsers', 'selected users')}?`}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        loading={bulkDelete.isPending}
      />
    </div>
  )
}
