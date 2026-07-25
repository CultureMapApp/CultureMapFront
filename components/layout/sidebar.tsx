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
  Compass,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'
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

export default function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const { manager, logout } = useAuth()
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
      <aside
        className={cn(
          'flex flex-col h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300 relative shrink-0',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        {/* Logo */}
        <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-sidebar-border', collapsed && 'justify-center px-2')}>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary shrink-0">
            <Compass className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <span className="text-base font-bold tracking-tight text-sidebar-foreground">
              CultureMap
            </span>
          )}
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
        <div className={cn('px-2 pb-4 pt-2 border-t border-sidebar-border flex items-center gap-2', collapsed && 'justify-center')}>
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
              <Link href="/settings" className="text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors" aria-label="Configurações">
                <Settings className="w-4 h-4" />
              </Link>
              <button onClick={logout} className="text-sidebar-foreground/50 hover:text-destructive transition-colors" aria-label="Sair" title="Sair">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[72px] z-10 flex items-center justify-center w-6 h-6 rounded-full bg-sidebar border border-sidebar-border text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors shadow-sm"
          aria-label={collapsed ? 'Expandir sidebar' : 'Recolher sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>
    </TooltipProvider>
  )
}
