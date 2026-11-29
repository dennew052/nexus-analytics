import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DateRangePreset } from '@/shared/ui/dateRangeUtils'

export type ThemeMode = 'light' | 'dark' | 'system'
export type Language = 'en' | 'ru'
export type Currency = 'USD' | 'EUR' | 'GBP' | 'RUB'
export type DateFormatOption = 'short' | 'medium' | 'long'

export interface UserProfile {
  name: string
  email: string
  company: string
  jobTitle: string
  avatar: string
}

export interface NotificationSettings {
  emailNotifications: boolean
  productUpdates: boolean
  securityAlerts: boolean
}

export interface PreferencesSettings {
  defaultPeriod: Exclude<DateRangePreset, 'custom'>
  defaultPageSize: number
  defaultCurrency: Currency
  dateFormat: DateFormatOption
}

interface SettingsState {
  theme: ThemeMode
  language: Language
  sidebarCollapsed: boolean
  profile: UserProfile
  notifications: NotificationSettings
  preferences: PreferencesSettings

  setTheme: (theme: ThemeMode) => void
  setLanguage: (language: Language) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  updateProfile: (profile: Partial<UserProfile>) => void
  updateNotifications: (notifications: Partial<NotificationSettings>) => void
  updatePreferences: (preferences: Partial<PreferencesSettings>) => void
  resetSettings: () => void
}

const defaultProfile: UserProfile = {
  name: 'Alexey Morozov',
  email: 'alexey.morozov@nexus-analytics.io',
  company: 'Nexus Technologies',
  jobTitle: 'VP of Product Analytics',
  avatar: '',
}

const defaultNotifications: NotificationSettings = {
  emailNotifications: true,
  productUpdates: true,
  securityAlerts: true,
}

const defaultPreferences: PreferencesSettings = {
  defaultPeriod: '30d',
  defaultPageSize: 10,
  defaultCurrency: 'USD',
  dateFormat: 'medium',
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      language: 'en',
      sidebarCollapsed: false,
      profile: defaultProfile,
      notifications: defaultNotifications,
      preferences: defaultPreferences,

      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      updateProfile: (partial) =>
        set((state) => ({ profile: { ...state.profile, ...partial } })),
      updateNotifications: (partial) =>
        set((state) => ({ notifications: { ...state.notifications, ...partial } })),
      updatePreferences: (partial) =>
        set((state) => ({ preferences: { ...state.preferences, ...partial } })),
      resetSettings: () =>
        set({
          theme: 'system',
          language: 'en',
          profile: defaultProfile,
          notifications: defaultNotifications,
          preferences: defaultPreferences,
        }),
    }),
    {
      name: 'nexus-analytics-settings',
    },
  ),
)
