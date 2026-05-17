'use client'

import SectorComparisonPage from '@/components/sectors/sector-comparison-page'
import Sidebar from '@/components/layout/sidebar'
import Header from '@/components/layout/header'

export default function SectorCompareRoute() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8 max-w-7xl">
            <SectorComparisonPage />
          </div>
        </main>
      </div>
    </div>
  )
}
