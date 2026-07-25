'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Home, Menu } from 'lucide-react'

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
  surveys: 'Pesquisas Ativas',
  analysis: 'Análises',
  compare: 'Comparar Setores',
  settings: 'Configurações',
}

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  const crumbs = segments.map((seg, i) => {
    const href = '/' + segments.slice(0, i + 1).join('/')
    const label = BREADCRUMB_MAP[seg] ?? seg
    return { href, label, isLast: i === segments.length - 1 }
  })

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/95 backdrop-blur px-4 lg:px-6">
      {/* Abre o menu no mobile */}
      <button
        onClick={onMenuClick}
        className="shrink-0 -ml-1 flex items-center justify-center w-9 h-9 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu className="w-5 h-5" />
      </button>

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
    </header>
  )
}
