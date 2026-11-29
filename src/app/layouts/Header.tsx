import { useSettingsStore, type Language, type ThemeMode } from '@/features/settings/model/settingsStore'
import { Avatar, DropdownItem, DropdownMenu, IconButton } from '@/shared/ui'
import { Globe, Menu, Monitor, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

interface HeaderProps {
  onOpenMobileMenu: () => void
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)
  const language = useSettingsStore((s) => s.language)
  const setLanguage = useSettingsStore((s) => s.setLanguage)
  const profile = useSettingsStore((s) => s.profile)

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
    void i18n.changeLanguage(lang)
  }

  const themeIcon =
    theme === 'light' ? (
      <Sun className="w-4 h-4" />
    ) : theme === 'dark' ? (
      <Moon className="w-4 h-4" />
    ) : (
      <Monitor className="w-4 h-4" />
    )

  const themeOptions: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
    { value: 'light', label: t('theme.light'), icon: Sun },
    { value: 'dark', label: t('theme.dark'), icon: Moon },
    { value: 'system', label: t('theme.system'), icon: Monitor },
  ]

  return (
    <header className="h-16 shrink-0 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <IconButton
          aria-label={t('nav.openMenu')}
          onClick={onOpenMobileMenu}
          className="lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </IconButton>
        <span className="lg:hidden text-sm font-bold text-[var(--text-primary)]">
          Nexus Analytics
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language Switcher */}
        <DropdownMenu
          align="right"
          trigger={
            <button
              type="button"
              aria-label={t('language.label')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-md)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span className="uppercase text-xs font-semibold">{language}</span>
            </button>
          }
        >
          <DropdownItem onClick={() => handleLanguageChange('en')}>
            <span className={language === 'en' ? 'font-semibold text-[var(--color-primary)]' : ''}>
              English (EN)
            </span>
          </DropdownItem>
          <DropdownItem onClick={() => handleLanguageChange('ru')}>
            <span className={language === 'ru' ? 'font-semibold text-[var(--color-primary)]' : ''}>
              Русский (RU)
            </span>
          </DropdownItem>
        </DropdownMenu>

        {/* Theme Switcher */}
        <DropdownMenu
          align="right"
          trigger={
            <IconButton aria-label={t('theme.toggle')} title={t('theme.toggle')}>
              {themeIcon}
            </IconButton>
          }
        >
          {themeOptions.map((opt) => {
            const Icon = opt.icon
            return (
              <DropdownItem
                key={opt.value}
                icon={<Icon className="w-4 h-4" />}
                onClick={() => setTheme(opt.value)}
              >
                <span className={theme === opt.value ? 'font-semibold text-[var(--color-primary)]' : ''}>
                  {opt.label}
                </span>
              </DropdownItem>
            )
          })}
        </DropdownMenu>

        {/* User Profile link */}
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-[var(--radius-md)] hover:bg-[var(--bg-muted)] transition-colors"
          aria-label={t('nav.settings')}
        >
          <Avatar name={profile.name} src={profile.avatar} size="sm" />
          <div className="hidden md:flex flex-col text-left leading-tight">
            <span className="text-xs font-semibold text-[var(--text-primary)] truncate max-w-[130px]">
              {profile.name}
            </span>
            <span className="text-[11px] text-[var(--text-muted)] truncate max-w-[130px]">
              {profile.jobTitle}
            </span>
          </div>
        </button>
      </div>
    </header>
  )
}
