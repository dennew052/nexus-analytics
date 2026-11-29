import { useSettingsStore } from '@/features/settings/model/settingsStore'
import { getResolvedTheme } from '@/features/theme/themeUtils'
import React, { useEffect } from 'react'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSettingsStore((s) => s.theme)

  useEffect(() => {
    const apply = () => {
      const resolved = getResolvedTheme(theme)
      document.documentElement.setAttribute('data-theme', resolved)
      document.documentElement.classList.toggle('dark', resolved === 'dark')
    }

    apply()

    if (theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)')
      const handler = () => apply()
      media.addEventListener('change', handler)
      return () => media.removeEventListener('change', handler)
    }
  }, [theme])

  return <>{children}</>
}
