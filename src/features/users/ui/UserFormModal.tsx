import type { User, UserRole, UserStatus } from '@/entities/user/types'
import { userFormSchema, type UserFormValues } from '@/features/users/model/userSchema'
import { Button, Input, Modal, Select } from '@/shared/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

interface UserFormModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (values: UserFormValues) => Promise<void>
  user?: User | null
  loading?: boolean
}

export function UserFormModal({
  open,
  onClose,
  onSubmit,
  user,
  loading = false,
}: UserFormModalProps) {
  const { t } = useTranslation()
  const isEditing = Boolean(user)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      role: 'viewer',
      status: 'active',
      company: '',
    },
  })

  useEffect(() => {
    if (open) {
      if (user) {
        reset({
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status,
          company: user.company,
        })
      } else {
        reset({
          fullName: '',
          email: '',
          role: 'viewer',
          status: 'active',
          company: '',
        })
      }
    }
  }, [open, user, reset])

  const roleOptions: Array<{ value: UserRole; label: string }> = [
    { value: 'admin', label: t('users.roles.admin', 'Admin') },
    { value: 'analyst', label: t('users.roles.analyst', 'Analyst') },
    { value: 'editor', label: t('users.roles.editor', 'Editor') },
    { value: 'viewer', label: t('users.roles.viewer', 'Viewer') },
  ]

  const statusOptions: Array<{ value: UserStatus; label: string }> = [
    { value: 'active', label: t('users.statuses.active', 'Active') },
    { value: 'pending', label: t('users.statuses.pending', 'Pending') },
    { value: 'inactive', label: t('users.statuses.inactive', 'Inactive') },
  ]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? t('users.editUser', 'Edit User') : t('users.createUser', 'Create User')}
      description={
        isEditing
          ? t('users.editUserDesc', 'Update user profile, role and account status')
          : t('users.createUserDesc', 'Add a new user to the workspace')
      }
      footer={
        <>
          <Button variant="outline" className="w-full sm:w-auto" onClick={onClose} disabled={loading}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="user-form" className="w-full sm:w-auto" loading={loading}>
            {isEditing ? t('common.save') : t('common.create')}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label={t('users.fullName', 'Full name')}
          placeholder="Jane Cooper"
          required
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <Input
          label={t('users.email', 'Email')}
          type="email"
          placeholder="jane.cooper@company.com"
          required
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label={t('users.role', 'Role')}
            options={roleOptions}
            error={errors.role?.message}
            {...register('role')}
          />
          <Select
            label={t('users.status', 'Status')}
            options={statusOptions}
            error={errors.status?.message}
            {...register('status')}
          />
        </div>
        <Input
          label={t('users.company', 'Company')}
          placeholder="Acme Inc."
          error={errors.company?.message}
          {...register('company')}
        />
      </form>
    </Modal>
  )
}
