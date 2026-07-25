import Sidebar from '@/components/layout/sidebar'
import Header from '@/components/layout/header'
import BackToSettings from '@/components/layout/back-to-settings'
import AuthGuard from '@/components/layout/auth-guard'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-6">
            <BackToSettings />
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
