import {
  useSettingsStore,
  type Currency,
  type DateFormatOption,
  type Language,
  type ThemeMode,
} from '@/features/settings/model/settingsStore'
import { cn } from '@/shared/lib/cn'
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  Input,
  Select,
  Switch,
  Tabs,
  toast,
  type DateRangePreset,
} from '@/shared/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { Bell, Globe, Monitor, Moon, Palette, RotateCcw, Sliders, Sun, User } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email'),
  company: z.string().trim().min(1, 'Company is required'),
  jobTitle: z.string().trim().min(1, 'Job title is required'),
  avatar: z.string().trim().optional(),
})

type ProfileFormValues = z.infer<typeof profileSchema>

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const [activeTab, setActiveTab] = useState('profile')
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false)

  const {
    theme,
    language,
    profile,
    notifications,
    preferences,
    setTheme,
    setLanguage,
    updateProfile,
    updateNotifications,
    updatePreferences,
    resetSettings,
  } = useSettingsStore()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
  })

  const handleProfileSave = (values: ProfileFormValues) => {
    updateProfile({
      name: values.name,
      email: values.email,
      company: values.company,
      jobTitle: values.jobTitle,
      avatar: values.avatar ?? '',
    })
    reset(values)
    toast.success(t('settings.profileSaved', 'Profile saved'))
  }

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
    void i18n.changeLanguage(lang)
    toast.success(t('settings.languageUpdated', 'Language updated'))
  }

  const handleResetAll = () => {
    resetSettings()
    void i18n.changeLanguage('en')
    setResetConfirmOpen(false)
    toast.info(t('settings.resetDone', 'Settings restored to defaults'))
  }

  const tabs = [
    { id: 'profile', label: t('settings.tabs.profile', 'Profile'), icon: <User className="w-4 h-4" /> },
    { id: 'appearance', label: t('settings.tabs.appearance', 'Appearance'), icon: <Palette className="w-4 h-4" /> },
    { id: 'notifications', label: t('settings.tabs.notifications', 'Notifications'), icon: <Bell className="w-4 h-4" /> },
    { id: 'preferences', label: t('settings.tabs.preferences', 'Preferences'), icon: <Sliders className="w-4 h-4" /> },
  ]

  const themeCards: Array<{ id: ThemeMode; label: string; desc: string; icon: typeof Sun }> = [
    { id: 'light', label: t('theme.light'), desc: t('settings.themeLightDesc', 'Clean bright interface'), icon: Sun },
    { id: 'dark', label: t('theme.dark'), desc: t('settings.themeDarkDesc', 'Low-light dark surface'), icon: Moon },
    { id: 'system', label: t('theme.system'), desc: t('settings.themeSystemDesc', 'Match OS preference'), icon: Monitor },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('settings.title', 'Settings')}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {t('settings.subtitle', 'Manage your profile, appearance, language and workspace defaults')}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<RotateCcw className="w-4 h-4" />}
          onClick={() => setResetConfirmOpen(true)}
        >
          {t('settings.resetDefaults', 'Reset defaults')}
        </Button>
      </div>

      <Tabs items={tabs} activeId={activeTab} onChange={setActiveTab} />

      {/* Profile Section */}
      {activeTab === 'profile' && (
        <Card>
          <CardHeader
            title={t('settings.profileTitle', 'Profile Information')}
            description={t('settings.profileDesc', 'Personal details displayed in the workspace header')}
          />

          <form onSubmit={handleSubmit(handleProfileSave)} className="space-y-5" noValidate>
            <div className="flex items-center gap-4">
              <Avatar name={profile.name} src={profile.avatar} size="xl" />
              <div className="flex-1 max-w-md">
                <Input
                  label={t('settings.avatarUrl', 'Avatar URL (optional)')}
                  placeholder="https://example.com/avatar.png"
                  {...register('avatar')}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('users.fullName', 'Full name')}
                required
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label={t('users.email', 'Email')}
                type="email"
                required
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label={t('users.company', 'Company')}
                required
                error={errors.company?.message}
                {...register('company')}
              />
              <Input
                label={t('settings.jobTitle', 'Job title')}
                required
                error={errors.jobTitle?.message}
                {...register('jobTitle')}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={!isDirty}>
                {t('common.save')}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Appearance & Language Section */}
      {activeTab === 'appearance' && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title={t('settings.appearanceTitle', 'Theme')}
              description={t('settings.appearanceDesc', 'Choose how Nexus Analytics looks across your workspace')}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {themeCards.map((card) => {
                const Icon = card.icon
                const active = theme === card.id
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setTheme(card.id)}
                    className={cn(
                      'flex flex-col items-start gap-2 p-4 rounded-[var(--radius-lg)] border text-left transition-all',
                      active
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] ring-2 ring-[var(--color-primary)]/20'
                        : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)]',
                    )}
                  >
                    <Icon
                      className={cn(
                        'w-5 h-5',
                        active ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]',
                      )}
                    />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{card.label}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{card.desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>

          <Card>
            <CardHeader
              title={t('language.label', 'Language')}
              description={t('settings.languageDesc', 'Select interface language and regional number formatting')}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(
                [
                  { id: 'en', label: 'English', native: 'English (US)' },
                  { id: 'ru', label: 'Русский', native: 'Russian (RU)' },
                ] as const
              ).map((lang) => {
                const active = language === lang.id
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => handleLanguageChange(lang.id)}
                    className={cn(
                      'flex items-center gap-3 p-4 rounded-[var(--radius-lg)] border text-left transition-all',
                      active
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] ring-2 ring-[var(--color-primary)]/20'
                        : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)]',
                    )}
                  >
                    <Globe
                      className={cn(
                        'w-5 h-5 shrink-0',
                        active ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]',
                      )}
                    />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{lang.label}</p>
                      <p className="text-xs text-[var(--text-muted)]">{lang.native}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Notifications Section */}
      {activeTab === 'notifications' && (
        <Card>
          <CardHeader
            title={t('settings.notificationsTitle', 'Notifications')}
            description={t('settings.notificationsDesc', 'Choose which alerts and digests you want to receive')}
          />
          <div className="space-y-5">
            <Switch
              label={t('settings.emailNotifications', 'Email notifications')}
              description={t('settings.emailNotificationsDesc', 'Receive daily summaries of transactions and key metrics')}
              checked={notifications.emailNotifications}
              onChange={(e) => {
                updateNotifications({ emailNotifications: e.target.checked })
                toast.success(t('settings.saved', 'Preference saved'))
              }}
            />
            <Switch
              label={t('settings.productUpdates', 'Product updates')}
              description={t('settings.productUpdatesDesc', 'Announcements about new analytics modules and releases')}
              checked={notifications.productUpdates}
              onChange={(e) => {
                updateNotifications({ productUpdates: e.target.checked })
                toast.success(t('settings.saved', 'Preference saved'))
              }}
            />
            <Switch
              label={t('settings.securityAlerts', 'Security alerts')}
              description={t('settings.securityAlertsDesc', 'Immediate alerts on unusual account activity or role changes')}
              checked={notifications.securityAlerts}
              onChange={(e) => {
                updateNotifications({ securityAlerts: e.target.checked })
                toast.success(t('settings.saved', 'Preference saved'))
              }}
            />
          </div>
        </Card>
      )}

      {/* Preferences Section */}
      {activeTab === 'preferences' && (
        <Card>
          <CardHeader
            title={t('settings.preferencesTitle', 'Workspace Preferences')}
            description={t('settings.preferencesDesc', 'Default period, pagination size, currency and date formatting')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Select
              label={t('settings.defaultPeriod', 'Default dashboard period')}
              value={preferences.defaultPeriod}
              onChange={(e) => {
                updatePreferences({
                  defaultPeriod: e.target.value as Exclude<DateRangePreset, 'custom'>,
                })
                toast.success(t('settings.saved', 'Preference saved'))
              }}
              options={[
                { value: '7d', label: t('datePresets.7d') },
                { value: '30d', label: t('datePresets.30d') },
                { value: '90d', label: t('datePresets.90d') },
                { value: '12m', label: t('datePresets.12m') },
              ]}
            />

            <Select
              label={t('settings.defaultPageSize', 'Default table page size')}
              value={String(preferences.defaultPageSize)}
              onChange={(e) => {
                updatePreferences({ defaultPageSize: Number(e.target.value) })
                toast.success(t('settings.saved', 'Preference saved'))
              }}
              options={[
                { value: '10', label: '10' },
                { value: '20', label: '20' },
                { value: '50', label: '50' },
                { value: '100', label: '100' },
              ]}
            />

            <Select
              label={t('settings.defaultCurrency', 'Default currency')}
              value={preferences.defaultCurrency}
              onChange={(e) => {
                updatePreferences({ defaultCurrency: e.target.value as Currency })
                toast.success(t('settings.saved', 'Preference saved'))
              }}
              options={[
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'GBP', label: 'GBP (£)' },
                { value: 'RUB', label: 'RUB (₽)' },
              ]}
            />

            <Select
              label={t('settings.dateFormat', 'Date format')}
              value={preferences.dateFormat}
              onChange={(e) => {
                updatePreferences({ dateFormat: e.target.value as DateFormatOption })
                toast.success(t('settings.saved', 'Preference saved'))
              }}
              options={[
                { value: 'short', label: t('settings.dateShort', 'Short (Nov 29)') },
                { value: 'medium', label: t('settings.dateMedium', 'Medium (Nov 29, 2026)') },
                { value: 'long', label: t('settings.dateLong', 'Long (November 29, 2026)') },
              ]}
            />
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetAll}
        title={t('settings.resetTitle', 'Reset all settings?')}
        description={t('settings.resetDesc', 'This will restore theme, language, profile and workspace preferences to defaults.')}
        confirmLabel={t('settings.resetDefaults', 'Reset defaults')}
        cancelLabel={t('common.cancel')}
      />
    </div>
  )
}
