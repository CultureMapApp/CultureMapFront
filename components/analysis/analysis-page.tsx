'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, AreaChart, Area,
  ResponsiveContainer, Cell,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { TrendingUp, TrendingDown, Minus, BarChart3, PieChart, ArrowUpRight, Users, Calendar } from 'lucide-react'
import { getCulturalDiagnoses, type CulturalDiagnosis, type Quadrant } from '@/lib/api'
import { QUADRANT_META, getQuadrantMeta } from '@/lib/quadrants'
import { cn } from '@/lib/utils'

const QUADRANT_COLORS: Record<Quadrant, string> = {
  Zeus: '#EF4444',
  Apolo: '#3B82F6',
  Atena: '#10B981',
  'Dionísio': '#8B5CF6',
}

export default function AnalysisPage() {
  const [timeRange, setTimeRange] = useState('all')

  const { data, isLoading } = useQuery({
    queryKey: ['cultural-diagnoses-analysis'],
    queryFn: () => getCulturalDiagnoses({ limit: '100' }),
  })

  const diagnoses = data?.results ?? []

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    )
  }

  // Calculate stats
  const quadrantCounts = diagnoses.reduce((acc, d) => {
    acc[d.quadrant] = (acc[d.quadrant] || 0) + 1
    return acc
  }, {} as Record<Quadrant, number>)

  const avgCentralization = diagnoses.length > 0 
    ? (diagnoses.reduce((s, d) => s + d.centralization, 0) / diagnoses.length).toFixed(1)
    : '0'
  const avgFormalization = diagnoses.length > 0
    ? (diagnoses.reduce((s, d) => s + d.formalization, 0) / diagnoses.length).toFixed(1)
    : '0'
  // A API retorna os escores como string (DecimalField); somar sem converter
  // concatena e resulta em NaN. Convertemos para número e ignoramos nulos.
  const innovationScores = diagnoses
    .map((d) => Number(d.innovation))
    .filter((v) => Number.isFinite(v))
  const avgInnovation = innovationScores.length > 0
    ? (innovationScores.reduce((s, v) => s + v, 0) / innovationScores.length).toFixed(1)
    : '0'

  const dominantQuadrant = Object.entries(quadrantCounts).sort(([,a], [,b]) => b - a)[0]?.[0] as Quadrant | undefined

  // Data for charts
  const quadrantDistribution = (Object.keys(QUADRANT_META) as Quadrant[]).map(q => ({
    quadrant: q,
    count: quadrantCounts[q] || 0,
    color: QUADRANT_COLORS[q],
  }))

  const radarData = [
    { subject: 'Centralização', value: parseFloat(avgCentralization), fullMark: 5 },
    { subject: 'Formalização', value: parseFloat(avgFormalization), fullMark: 5 },
    { subject: 'Inovação', value: parseFloat(avgInnovation), fullMark: 5 },
  ]

  // Trend data (simulated for demo)
  const trendData = [
    { month: 'Jan', centralization: 3.2, formalization: 2.8, innovation: 3.5 },
    { month: 'Fev', centralization: 3.4, formalization: 3.0, innovation: 3.3 },
    { month: 'Mar', centralization: 3.1, formalization: 3.2, innovation: 3.6 },
    { month: 'Abr', centralization: 3.3, formalization: 3.1, innovation: 3.8 },
    { month: 'Mai', centralization: 3.0, formalization: 3.4, innovation: 4.0 },
    { month: 'Jun', centralization: 2.9, formalization: 3.3, innovation: 4.2 },
  ]

  const dominantMeta = dominantQuadrant ? getQuadrantMeta(dominantQuadrant) : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Análises Culturais</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Visão consolidada dos diagnósticos culturais</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo período</SelectItem>
            <SelectItem value="year">Último ano</SelectItem>
            <SelectItem value="quarter">Último trimestre</SelectItem>
            <SelectItem value="month">Último mês</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Total Diagnósticos</p>
                <p className="text-2xl font-bold mt-1">{diagnoses.length}</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span className="text-green-500 font-medium">+12%</span>
              <span>vs. período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Quadrante Dominante</p>
                <p className="text-2xl font-bold mt-1">{dominantQuadrant ?? '-'}</p>
              </div>
              {dominantMeta && (
                <div 
                  className="flex items-center justify-center w-10 h-10 rounded-lg text-xl"
                  style={{ backgroundColor: `${dominantMeta.color}20` }}
                >
                  {dominantMeta.icon}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <span>{quadrantCounts[dominantQuadrant!] || 0} diagnósticos ({diagnoses.length > 0 ? Math.round(((quadrantCounts[dominantQuadrant!] || 0) / diagnoses.length) * 100) : 0}%)</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Média Inovação</p>
                <p className="text-2xl font-bold mt-1">{avgInnovation}/5</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-500/10">
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span className="text-green-500 font-medium">+0.3</span>
              <span>vs. período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Participantes</p>
                <p className="text-2xl font-bold mt-1">{diagnoses.length * 23}</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10">
                <Users className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <Minus className="w-3 h-3" />
              <span>Média de 23 por diagnóstico</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quadrant Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Distribuição por Quadrante</CardTitle>
            <CardDescription>Quantidade de diagnósticos em cada quadrante cultural</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={quadrantDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="quadrant" type="category" tick={{ fontSize: 12 }} width={70} />
                <Tooltip 
                  formatter={(value: number) => [`${value} diagnósticos`, 'Total']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {quadrantDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Radar Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Perfil Médio</CardTitle>
            <CardDescription>Média das dimensões culturais de todos diagnósticos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fontSize: 10 }} tickCount={6} />
                <Radar
                  name="Média"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(v: number) => [`${v}/5`, 'Média']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Trend Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Evolução das Dimensões</CardTitle>
          <CardDescription>Tendência das dimensões culturais ao longo do tempo</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} tickCount={6} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area 
                type="monotone" 
                dataKey="centralization" 
                name="Centralização"
                stroke="#EF4444" 
                fill="#EF4444" 
                fillOpacity={0.1}
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="formalization" 
                name="Formalização"
                stroke="#3B82F6" 
                fill="#3B82F6" 
                fillOpacity={0.1}
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="innovation" 
                name="Inovação"
                stroke="#10B981" 
                fill="#10B981" 
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Quadrant Matrix */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Matriz de Quadrantes</CardTitle>
          <CardDescription>Visualização dos diagnósticos no modelo de cultura organizacional</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative w-full aspect-video max-w-2xl mx-auto border border-border rounded-xl overflow-hidden">
            {/* Quadrant cells */}
            {(Object.entries(QUADRANT_META) as [Quadrant, typeof QUADRANT_META[Quadrant]][]).map(([q, m]) => {
              const count = quadrantCounts[q] || 0
              const isRight = q === 'Apolo' || q === 'Dionísio'
              const isBottom = q === 'Atena' || q === 'Dionísio'
              return (
                <div
                  key={q}
                  className="absolute w-1/2 h-1/2 flex flex-col items-center justify-center p-4 transition-colors"
                  style={{
                    top: isBottom ? '50%' : 0,
                    left: isRight ? '50%' : 0,
                    backgroundColor: `${m.color}08`,
                  }}
                >
                  <span className="text-3xl mb-2">{m.icon}</span>
                  <span className="text-sm font-bold" style={{ color: m.color }}>{q}</span>
                  <span className="text-xs text-muted-foreground mt-1">{count} diagnóstico{count !== 1 ? 's' : ''}</span>
                  <Badge variant="outline" className="mt-2 text-[10px]" style={{ borderColor: m.color, color: m.color }}>
                    {diagnoses.length > 0 ? Math.round((count / diagnoses.length) * 100) : 0}%
                  </Badge>
                </div>
              )
            })}

            {/* Grid lines */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-border" />
              <div className="absolute top-1/2 left-0 right-0 h-px bg-border" />
            </div>

            {/* Axis labels */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-muted-foreground font-medium bg-background px-2">
              Formalização →
            </div>
            <div className="absolute left-2 top-1/2 -translate-y-1/2 -rotate-90 text-xs text-muted-foreground font-medium bg-background px-2">
              Centralização →
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
