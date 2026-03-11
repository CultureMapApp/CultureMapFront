'use client';

import { SectorsPage } from '@/components/sectors/sectors-page';
import Sidebar from '@/components/layout/sidebar';
import Header from '@/components/layout/header';

export default function SectorsRoute() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8 max-w-6xl">
            <SectorsPage />
          </div>
        </main>
      </div>
    </div>
  );
}
