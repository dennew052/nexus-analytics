import { Header } from '@/app/layouts/Header'
import { Sidebar } from '@/app/layouts/Sidebar'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-[100dvh] w-full max-w-full overflow-hidden bg-[var(--bg-subtle)] text-[var(--text-primary)]">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      <div className="flex flex-1 flex-col min-w-0 max-w-full overflow-hidden">
        <Header onOpenMobileMenu={() => setMobileOpen(true)} />

        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px] min-w-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
