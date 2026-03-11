'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Bell, ChevronRight, Search, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const BREADCRUMB_MAP: Record<string, string> = {
  '': 'Dashboard',
  organizations: 'Organizações',
  sectors: 'Setores',
  managers: 'Gestores',
  questionnaires: 'Questionários',
  questions: 'Questões',
  dimensions: 'Dimensões',
  answers: 'Respostas',
  diagnoses: 'Diagnósticos Culturais',
  'sector-diagnoses': 'Diagnósticos de Setor',
  recommendations: 'Recomendações',
  survey: 'Pesquisa',
  settings: 'Configurações',
}

export default function Header() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  const crumbs = segments.map((seg, i) => {
    const href = '/' + segments.slice(0, i + 1).join('/')
    const label = BREADCRUMB_MAP[seg] ?? seg
    return { href, label, isLast: i === segments.length - 1 }
  })

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-border bg-background/95 backdrop-blur px-6">
      {/* Breadcrumbs */}
      <nav aria-label="Navegação estrutural" className="flex items-center gap-1 text-sm flex-1 min-w-0">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
          <Home className="w-4 h-4" />
          <span className="sr-only">Dashboard</span>
        </Link>
        {crumbs.map((crumb) => (
          <span key={crumb.href} className="flex items-center gap-1 min-w-0">
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            {crumb.isLast ? (
              <span className="font-medium text-foreground truncate">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="text-muted-foreground hover:text-foreground transition-colors truncate">
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <Button variant="outline" size="sm" className="gap-2 text-muted-foreground hidden sm:flex">
          <Search className="w-3.5 h-3.5" />
          <span className="text-xs">Buscar...</span>
          <kbd className="pointer-events-none hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>
        <Button variant="ghost" size="icon" className={cn('relative text-muted-foreground')} aria-label="Notificações">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
        </Button>
      </div>
    </header>
  )
}
