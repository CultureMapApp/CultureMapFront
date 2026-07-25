'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from '@/components/layout/sidebar'
import Header from '@/components/layout/header'
import BackToSettings from '@/components/layout/back-to-settings'
import AuthGuard from '@/components/layout/auth-guard'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  // Fecha o drawer sempre que a rota muda (navegou por um item do menu).
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
        {/* min-w-0 evita que tabelas largas empurrem o layout no mobile */}
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <Header onMenuClick={() => setMobileOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            <BackToSettings />
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
