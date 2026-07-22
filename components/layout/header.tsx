'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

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
    </header>
  )
}
