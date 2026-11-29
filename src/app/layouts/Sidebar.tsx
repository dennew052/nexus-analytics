import { useSettingsStore } from '@/features/settings/model/settingsStore'
import { cn } from '@/shared/lib/cn'
import { Drawer, Tooltip } from '@/shared/ui'
import {
  ArrowLeftRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'

interface NavItem {
  to: string
  labelKey: string
  icon: React.ComponentType<{ className?: string }>
}

const navItems: NavItem[] = [
  { to: '/overview', labelKey: 'nav.overview', icon: LayoutDashboard },
  { to: '/analytics', labelKey: 'nav.analytics', icon: BarChart3 },
  { to: '/users', labelKey: 'nav.users', icon: Users },
  { to: '/transactions', labelKey: 'nav.transactions', icon: ArrowLeftRight },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
]

function BrandLogo({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5 px-2', collapsed && 'justify-center px-0')}>
      <div className="w-8 h-8 rounded-[var(--radius-md)] bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0 shadow-sm">
        <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none overflow-hidden">
          <span className="text-base font-bold tracking-tight text-[var(--text-primary)] truncate">
            Nexus
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-[var(--color-primary)]">
            Analytics
          </span>
        </div>
      )}
    </div>
  )
}

interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const { t } = useTranslation()
  const collapsed = useSettingsStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useSettingsStore((s) => s.toggleSidebar)

  const renderLinks = (isCollapsed: boolean, onItemClick?: () => void) => (
    <nav aria-label="Main navigation" className="flex-1 flex flex-col gap-1 px-2.5 py-4">
      {navItems.map((item) => {
        const Icon = item.icon
        const label = t(item.labelKey)

        const link = (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onItemClick}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-all duration-[var(--transition-fast)]',
                isCollapsed && 'justify-center px-2',
                isActive
                  ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] shadow-[inset_3px_0_0_0_var(--color-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]',
              )
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="truncate">{label}</span>}
          </NavLink>
        )

        if (isCollapsed) {
          return (
            <Tooltip key={item.to} content={label} side="right" delay={150}>
              <div className="w-full">{link}</div>
            </Tooltip>
          )
        }

        return link
      })}
    </nav>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)]',
          'transition-all duration-[var(--transition-normal)] select-none',
          collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]',
        )}
      >
        {/* Top logo */}
        <div className="h-16 flex items-center justify-between px-3 border-b border-[var(--border-muted)] shrink-0">
          <BrandLogo collapsed={collapsed} />
        </div>

        {/* Navigation links */}
        {renderLinks(collapsed)}

        {/* Collapse toggle */}
        <div className="p-2.5 border-t border-[var(--border-muted)] shrink-0">
          <Tooltip
            content={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            side="right"
            delay={200}
          >
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
              className={cn(
                'flex items-center gap-2.5 w-full rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium',
                'text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] transition-colors',
                collapsed && 'justify-center px-2',
              )}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              {!collapsed && <span className="truncate">{t('nav.collapseSidebar')}</span>}
            </button>
          </Tooltip>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <Drawer open={mobileOpen} onClose={onMobileClose} side="left" size="sm">
        <div className="flex flex-col h-full -m-5">
          <div className="h-16 flex items-center px-4 border-b border-[var(--border-muted)]">
            <BrandLogo collapsed={false} />
          </div>
          {renderLinks(false, onMobileClose)}
        </div>
      </Drawer>
    </>
  )
}
