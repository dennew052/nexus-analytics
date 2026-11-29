import { useSettingsStore } from '@/features/settings/model/settingsStore'
import {
  formatCompact,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercent,
  formatRelativeTime,
} from '@/shared/lib/utils'
import { useCallback } from 'react'

export function useLocaleFormat() {
  const language = useSettingsStore((s) => s.language)
  const currency = useSettingsStore((s) => s.preferences.defaultCurrency)
  const dateFormat = useSettingsStore((s) => s.preferences.dateFormat)

  const locale = language === 'ru' ? 'ru-RU' : 'en-US'

  const currencyFn = useCallback(
    (value: number) => formatCurrency(value, currency, locale),
    [currency, locale],
  )

  const numberFn = useCallback((value: number) => formatNumber(value, locale), [locale])

  const compactFn = useCallback((value: number) => formatCompact(value, locale), [locale])

  const percentFn = useCallback((value: number) => formatPercent(value, locale), [locale])

  const dateFn = useCallback(
    (date: Date | string, overrideFormat?: 'short' | 'medium' | 'long') =>
      formatDate(date, overrideFormat ?? dateFormat, locale),
    [dateFormat, locale],
  )

  const dateTimeFn = useCallback(
    (date: Date | string) => formatDateTime(date, locale),
    [locale],
  )

  const relativeTimeFn = useCallback(
    (date: Date | string) => formatRelativeTime(date, locale),
    [locale],
  )

  return {
    locale,
    currency,
    formatCurrency: currencyFn,
    formatNumber: numberFn,
    formatCompact: compactFn,
    formatPercent: percentFn,
    formatDate: dateFn,
    formatDateTime: dateTimeFn,
    formatRelativeTime: relativeTimeFn,
  }
}
