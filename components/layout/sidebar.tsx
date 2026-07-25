'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Layers,
  MessageSquare,
  Stethoscope,
  PieChart,
  Lightbulb,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/components/auth-provider'

const NAV_GROUPS = [
  {
    label: 'Visão Geral',
    items: [
      { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Estrutura',
    items: [
      { label: 'Setores', href: '/sectors', icon: Layers },
      { label: 'Comparar Setores', href: '/sectors/compare', icon: PieChart },
      { label: 'Gestores', href: '/managers', icon: Users },
    ],
  },
  {
    label: 'Pesquisas',
    items: [
      { label: 'Questionários', href: '/questionnaires', icon: ClipboardList },
      { label: 'Dimensões', href: '/dimensions', icon: Layers },
      { label: 'Pesquisas Ativas', href: '/surveys', icon: MessageSquare },
    ],
  },
  {
    label: 'Resultados',
    items: [
      { label: 'Diagnósticos', href: '/diagnoses', icon: Stethoscope },
      { label: 'Análises', href: '/analysis', icon: PieChart },
      { label: 'Recomendações', href: '/recommendations', icon: Lightbulb },
    ],
  },
]

type SidebarProps = {
  mobileOpen?: boolean
  onClose?: () => void
}

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const { manager, logout } = useAuth()

  // O modo "mini" (colapsado) é exclusivo do desktop. Ao entrar em telas
  // pequenas, força a exibição completa dentro do drawer.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    const apply = (matches: boolean) => {
      if (matches) setCollapsed(false)
    }
    apply(mq.matches)
    const handler = (e: MediaQueryListEvent) => apply(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const displayName = manager?.name ?? 'Gestor'
  const displayEmail = manager?.email ?? ''
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'CM'

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <TooltipProvider delayDuration={0}>
      {/* Backdrop (apenas mobile, quando o drawer está aberto) */}
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      />

      <aside
        className={cn(
          'flex flex-col h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border',
          // Mobile: drawer fixo deslizante por cima do conteúdo.
          'fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] transition-transform duration-300',
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
          // Desktop: volta ao fluxo do layout, com largura colapsável.
          'lg:relative lg:z-auto lg:max-w-none lg:translate-x-0 lg:shrink-0 lg:shadow-none lg:transition-all',
          collapsed ? 'lg:w-16' : 'lg:w-60'
        )}
      >
        {/* Logo + fechar (mobile) */}
        <div className={cn('flex items-center gap-2.5 px-4 py-5 border-b border-sidebar-border', collapsed && 'lg:justify-center lg:px-2')}>
          <img src="/logo-icon.png" alt="CultureMap" className="w-8 h-8 object-contain shrink-0" />
          {!collapsed && (
            <span className="text-base font-bold tracking-tight text-sidebar-foreground">
              CultureMap
            </span>
          )}
          <button
            onClick={onClose}
            className="ml-auto text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40 px-2 mb-1">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.href)
                  const Icon = item.icon
                  return (
                    <li key={item.href}>
                      {collapsed ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              href={item.href}
                              onClick={onClose}
                              className={cn(
                                'flex items-center justify-center w-full h-9 rounded-md transition-colors',
                                active
                                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                              )}
                            >
                              <Icon className="w-4 h-4" />
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent side="right" className="text-xs">
                            {item.label}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className={cn(
                            'flex items-center gap-2.5 px-2 h-9 rounded-md text-sm transition-colors',
                            active
                              ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
                              : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                          )}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className={cn('px-2 pb-4 pt-2 border-t border-sidebar-border flex items-center gap-2', collapsed && 'lg:justify-center')}>
          <Avatar className="w-8 h-8 shrink-0">
            <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">{initials}</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-medium truncate">{displayName}</p>
                {manager?.is_superadmin && (
                  <span className="shrink-0 rounded bg-primary/20 text-primary text-[9px] font-semibold px-1 py-0.5 leading-none">
                    SUPER
                  </span>
                )}
              </div>
              <p className="text-[10px] text-sidebar-foreground/50 truncate">
                {manager?.is_superadmin ? 'Super Admin · todas as empresas' : displayEmail}
              </p>
            </div>
          )}
          {!collapsed && (
            <div className="flex items-center gap-1">
              <Link href="/settings" onClick={onClose} className="text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors" aria-label="Configurações">
                <Settings className="w-4 h-4" />
              </Link>
              <button onClick={logout} className="text-sidebar-foreground/50 hover:text-destructive transition-colors" aria-label="Sair" title="Sair">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Collapse toggle (apenas desktop) */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[72px] z-10 hidden lg:flex items-center justify-center w-6 h-6 rounded-full bg-sidebar border border-sidebar-border text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors shadow-sm"
          aria-label={collapsed ? 'Expandir sidebar' : 'Recolher sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>
    </TooltipProvider>
  )
}
