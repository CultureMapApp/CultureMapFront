'use client'

import { useQuery } from '@tanstack/react-query'
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Building2, ClipboardCheck, Stethoscope, MessageSquare, ArrowRight, Clock } from 'lucide-react'
import { StatCard } from '@/components/ui/stat-card'
import { QuadrantBadge } from '@/components/ui/quadrant-badge'
import { CardSkeleton, TableSkeleton } from '@/components/ui/skeletons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { getOrganizations, getCulturalDiagnoses, getQuestionnaires } from '@/lib/api'
import { QUADRANT_META } from '@/lib/quadrants'
import type { Quadrant } from '@/lib/api'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const QUADRANT_KEYS: Quadrant[] = ['Zeus', 'Apolo', 'Atena', 'Dionísio']

export default function DashboardPage() {
  const { data: orgsData, isLoading: orgsLoading } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => getOrganizations(),
  })

  const { data: diagnosesData, isLoading: diagnosesLoading } = useQuery({
    queryKey: ['cultural-diagnoses'],
    queryFn: () => getCulturalDiagnoses(),
  })

  const { data: questionnairesData, isLoading: questionnairesLoading } = useQuery({
    queryKey: ['questionnaires'],
    queryFn: () => getQuestionnaires(),
  })

  const organizations = orgsData?.results ?? []
  const diagnoses = diagnosesData?.results ?? []
  const questionnaires = questionnairesData?.results ?? []

  const activeQuestionnaires = questionnaires.filter((q) => q.is_active).length

  // Quadrant distribution
  const quadrantCounts = QUADRANT_KEYS.map((q) => ({
    name: q,
    value: diagnoses.filter((d) => d.quadrant === q).length,
    color: QUADRANT_META[q].chartColor,
    icon: QUADRANT_META[q].icon,
  })).filter((q) => q.value > 0)

  const recentActivity = [
    ...diagnoses.slice(0, 3).map((d) => ({
      id: d.id,
      type: 'diagnosis' as const,
      label: `Diagnóstico gerado para ${d.organization_name ?? 'Organização'}`,
      quadrant: d.quadrant,
      date: d.created_at,
      href: `/diagnoses/${d.id}`,
    })),
    ...questionnaires
      .filter((q) => q.is_active)
      .slice(0, 2)
      .map((q) => ({
        id: q.id,
        type: 'questionnaire' as const,
        label: `Questionário ativado: ${q.title}`,
        quadrant: null,
        date: q.created_at,
        href: `/questionnaires/${q.id}`,
      })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Visão geral da plataforma CultureMap
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {orgsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              title="Total de Organizações"
              value={orgsData?.count ?? 0}
              subtitle="Organizações cadastradas"
              icon={Building2}
              iconClassName="bg-primary/10"
            />
            <StatCard
              title="Questionários Ativos"
              value={activeQuestionnaires}
              subtitle={`de ${questionnairesData?.count ?? 0} no total`}
              icon={ClipboardCheck}
              iconClassName="bg-emerald-100"
            />
            <StatCard
              title="Diagnósticos (30 dias)"
              value={diagnoses.length}
              subtitle="Diagnósticos gerados"
              icon={Stethoscope}
              iconClassName="bg-violet-100"
            />
            <StatCard
              title="Respostas Coletadas"
              value="—"
              subtitle="Total de respostas"
              icon={MessageSquare}
              iconClassName="bg-amber-100"
            />
          </>
        )}
      </div>

      {/* Middle section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Quadrant Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Distribuição por Quadrante</CardTitle>
            <p className="text-xs text-muted-foreground">
              Classificação cultural das organizações diagnosticadas
            </p>
          </CardHeader>
          <CardContent>
            {diagnosesLoading ? (
              <div className="flex items-center justify-center h-56">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
              </div>
            ) : quadrantCounts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-56 text-muted-foreground gap-2">
                <Stethoscope className="w-8 h-8 opacity-30" />
                <p className="text-sm">Nenhum diagnóstico disponível</p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <ResponsiveContainer width={220} height={220}>
                  <RechartsPie>
                    <Pie
                      data={quadrantCounts}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {quadrantCounts.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [`${value} diagnóstico(s)`, name]}
                      contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                    />
                  </RechartsPie>
                </ResponsiveContainer>
                <div className="flex flex-col gap-3 flex-1">
                  {QUADRANT_KEYS.map((q) => {
                    const meta = QUADRANT_META[q]
                    const count = diagnoses.filter((d) => d.quadrant === q).length
                    const pct = diagnoses.length > 0 ? Math.round((count / diagnoses.length) * 100) : 0
                    return (
                      <div key={q} className="flex items-center gap-3">
                        <span className="text-base">{meta.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium">{q}</span>
                            <span className="text-xs text-muted-foreground">{count} ({pct}%)</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${pct}%`, backgroundColor: meta.chartColor }}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Atividade Recente</CardTitle>
            <p className="text-xs text-muted-foreground">Últimas ações na plataforma</p>
          </CardHeader>
          <CardContent>
            {diagnosesLoading || questionnairesLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted animate-pulse shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-muted rounded animate-pulse" />
                      <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentActivity.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-2">
                <Clock className="w-6 h-6 opacity-30" />
                <p className="text-sm">Sem atividade recente</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {recentActivity.map((item) => (
                  <li key={`${item.type}-${item.id}`}>
                    <Link href={item.href} className="flex items-start gap-3 group hover:bg-accent rounded-lg p-2 -mx-2 transition-colors">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        {item.type === 'diagnosis' ? (
                          <Stethoscope className="w-3.5 h-3.5 text-primary" />
                        ) : (
                          <ClipboardCheck className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                          {item.label}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {item.quadrant && <QuadrantBadge quadrant={item.quadrant} size="sm" />}
                          <span className="text-[10px] text-muted-foreground">
                            {format(new Date(item.date), "d MMM yyyy", { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Organizations at a Glance */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base">Organizações</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">Visão rápida das organizações cadastradas</p>
          </div>
          <Button variant="ghost" size="sm" asChild className="gap-1 text-xs">
            <Link href="/organizations">
              Ver todas <ArrowRight className="w-3 h-3" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {orgsLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : organizations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground gap-2">
              <Building2 className="w-7 h-7 opacity-30" />
              <p className="text-sm">Nenhuma organização cadastrada</p>
              <Button size="sm" asChild>
                <Link href="/organizations">Adicionar organização</Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted-foreground border-b border-border">
                    <th className="pb-2 pr-4 font-medium">Organização</th>
                    <th className="pb-2 pr-4 font-medium">Setores</th>
                    <th className="pb-2 pr-4 font-medium">Questionários</th>
                    <th className="pb-2 pr-4 font-medium">Último quadrante</th>
                    <th className="pb-2 font-medium">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {organizations.slice(0, 6).map((org) => (
                    <tr
                      key={org.id}
                      className="hover:bg-accent/50 transition-colors cursor-pointer"
                      onClick={() => (window.location.href = `/organizations/${org.id}`)}
                    >
                      <td className="py-2.5 pr-4">
                        <span className="font-medium text-foreground">{org.name}</span>
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{org.sectors_count}</td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{org.questionnaires_count}</td>
                      <td className="py-2.5 pr-4">
                        <QuadrantBadge quadrant={org.latest_quadrant} size="sm" />
                      </td>
                      <td className="py-2.5 text-muted-foreground text-xs">
                        {format(new Date(org.created_at), "d MMM yyyy", { locale: ptBR })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
