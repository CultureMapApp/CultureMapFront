'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import {
  Sun, Moon, Monitor, Building2, Users, Layers, Compass, Stethoscope, ClipboardList, ChevronRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api'
const APP_VERSION = '0.1.0'

const THEME_OPTIONS = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
] as const

// ?from=settings faz a página de destino exibir a setinha "Voltar às Configurações".
const QUICK_LINKS = [
  { href: '/organizations?from=settings', label: 'Organizações', desc: 'Empresas diagnosticadas', icon: Building2 },
  { href: '/managers?from=settings', label: 'Gestores', desc: 'Cadastro de gestores', icon: Users },
  { href: '/dimensions?from=settings', label: 'Dimensões', desc: 'Eixos culturais (fixos)', icon: Layers },
  { href: '/surveys?from=settings', label: 'Pesquisas Ativas', desc: 'Questionário Cultural', icon: ClipboardList },
  { href: '/diagnoses?from=settings', label: 'Diagnósticos', desc: 'Resultados e quadrantes', icon: Stethoscope },
]

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-2.5 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground text-right break-words">{children}</span>
    </div>
  )
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Preferências de exibição e informações do CultureMap.</p>
      </div>

      {/* Aparência */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Aparência</CardTitle>
          <p className="text-xs text-muted-foreground">Escolha o tema da interface.</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon
              const active = mounted && theme === opt.value
              return (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                    active ? 'border-primary bg-primary/5 shadow-sm' : 'border-border hover:border-primary/50 hover:bg-accent',
                  )}
                  aria-pressed={active}
                >
                  <Icon className={cn('w-5 h-5', active ? 'text-primary' : 'text-muted-foreground')} />
                  <span className={cn('text-sm font-medium', active ? 'text-primary' : 'text-foreground')}>{opt.label}</span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Sobre o CultureMap */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Compass className="w-4 h-4 text-primary" />Sobre o CultureMap
          </CardTitle>
          <p className="text-xs text-muted-foreground">Modelo teórico e instrumento de diagnóstico.</p>
        </CardHeader>
        <CardContent className="pt-0">
          <InfoRow label="Modelo cultural">Charles Handy — Centralização × Formalização</InfoRow>
          <InfoRow label="Quadrantes">Zeus · Apolo · Atena · Dionísio</InfoRow>
          <InfoRow label="Instrumento">Questionário Cultural fixo — 45 itens</InfoRow>
          <InfoRow label="Composição">36 itens de cultura (CO) + 9 de transformação digital (TD)</InfoRow>
          <InfoRow label="Dimensões">Centralização · Formalização · Inovação (prontidão digital)</InfoRow>
          <InfoRow label="Escala">Likert 1–5 (Discordo Totalmente → Concordo Totalmente)</InfoRow>
          <InfoRow label="API">
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{API_URL}</code>
          </InfoRow>
          <InfoRow label="Versão">{APP_VERSION}</InfoRow>
        </CardContent>
      </Card>

      {/* Atalhos de gerência */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Gerência</CardTitle>
          <p className="text-xs text-muted-foreground">Acesso rápido às áreas de administração.</p>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="divide-y divide-border">
            {QUICK_LINKS.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-3 py-3 group hover:bg-accent/40 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium text-foreground">{link.label}</span>
                    <span className="block text-xs text-muted-foreground">{link.desc}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
