'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts'
import { ArrowLeft, Lightbulb, Plus, Trash2, ChevronDown, Sparkles, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { QuadrantBadge } from '@/components/ui/quadrant-badge'
import { getCulturalDiagnosis, createRecommendation, deleteRecommendation, generateDiagnosisReport, type Recommendation } from '@/lib/api'
import { QUADRANT_META, getQuadrantMeta } from '@/lib/quadrants'
import type { Quadrant } from '@/lib/api'
import { Markdown } from '@/components/ui/markdown'
import { cn } from '@/lib/utils'

const QUADRANT_POSITIONS: Record<Quadrant, { x: string; y: string }> = {
  Zeus: { x: '25%', y: '25%' },
  Apolo: { x: '75%', y: '25%' },
  Atena: { x: '25%', y: '75%' },
  Dionísio: { x: '75%', y: '75%' },
}

export default function DiagnosisDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const qc = useQueryClient()
  const [addRecOpen, setAddRecOpen] = useState(false)
  const [deleteRecTarget, setDeleteRecTarget] = useState<Recommendation | null>(null)
  const [recText, setRecText] = useState('')
  const [expandedRecs, setExpandedRecs] = useState<Set<string>>(new Set())

  const { data: diagnosis, isLoading } = useQuery({
    queryKey: ['diagnosis', id],
    queryFn: () => getCulturalDiagnosis(id),
  })

  const addRecMutation = useMutation({
    mutationFn: () => createRecommendation({ diagnosis: id, text: recText }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['diagnosis', id] })
      toast.success('Recomendação adicionada!')
      setAddRecOpen(false)
      setRecText('')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteRecMutation = useMutation({
    mutationFn: (recId: string) => deleteRecommendation(recId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['diagnosis', id] })
      toast.success('Recomendação excluída.')
      setDeleteRecTarget(null)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const reportMutation = useMutation({
    mutationFn: () => generateDiagnosisReport(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['diagnosis', id] })
      toast.success('Relatório gerado com IA!')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    )
  }

  if (!diagnosis) return <div className="text-muted-foreground">Diagnóstico não encontrado.</div>

  const meta = getQuadrantMeta(diagnosis.quadrant)!

  const radarData = [
    { subject: 'Centralização', value: diagnosis.centralization, fullMark: 5 },
    { subject: 'Formalização', value: diagnosis.formalization, fullMark: 5 },
    { subject: 'Inovação', value: diagnosis.innovation, fullMark: 5 },
  ]

  const toggleRec = (recId: string) => {
    setExpandedRecs((prev) => {
      const next = new Set(prev)
      if (next.has(recId)) next.delete(recId)
      else next.add(recId)
      return next
    })
  }

  return (
    <div className="space-y-6">
      {/* Back */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className="w-4 h-4" /></Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Diagnóstico Cultural</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{diagnosis.name ?? `Diagnóstico ${diagnosis.id.slice(0, 8)}`}</p>
        </div>
      </div>

      {/* Hero Quadrant Card */}
      <div
        className={`relative rounded-2xl overflow-hidden border-2 ${meta.borderColor}`}
        style={{ background: `linear-gradient(135deg, ${meta.color}18 0%, ${meta.color}08 100%)` }}
      >
        <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse at top right, ${meta.color}20, transparent 60%)` }} />
        <div className="relative p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="text-7xl select-none">{meta.icon}</div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: meta.color }}>Quadrante Cultural</p>
            <h2 className="text-5xl font-black tracking-tight" style={{ color: meta.color }}>{diagnosis.quadrant.toUpperCase()}</h2>
            <p className="text-base text-foreground/80 mt-2 max-w-xl leading-relaxed">{meta.description}</p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">
              {format(new Date(diagnosis.created_at), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </span>
            <QuadrantBadge quadrant={diagnosis.quadrant} />
          </div>
        </div>
      </div>

      {/* Radar + Score Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Radar Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Perfil Cultural</CardTitle>
            <p className="text-xs text-muted-foreground">Pontuação por dimensão (escala 0–5)</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fontSize: 10 }} tickCount={6} />
                <Radar
                  name="Pontuação"
                  dataKey="value"
                  stroke={meta.color}
                  fill={meta.color}
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
                <Tooltip
                  formatter={(v: number) => [`${v}/5`, 'Pontuação']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Score Cards */}
        <div className="flex flex-col gap-3">
          {[
            { label: 'Centralização', value: diagnosis.centralization, desc: 'Concentração de poder e decisões' },
            { label: 'Formalização', value: diagnosis.formalization, desc: 'Estrutura, processos e procedimentos' },
            { label: 'Inovação', value: diagnosis.innovation, desc: 'Criatividade e orientação à mudança' },
          ].map((dim) => {
            const pct = (dim.value / 5) * 100
            return (
              <Card key={dim.label}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-semibold">{dim.label}</p>
                      <p className="text-xs text-muted-foreground">{dim.desc}</p>
                    </div>
                    {/* Circular gauge approximation */}
                    <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
                      <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
                        <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--border))" strokeWidth="5" />
                        <circle
                          cx="28" cy="28" r="22"
                          fill="none"
                          stroke={meta.color}
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 22}`}
                          strokeDashoffset={`${2 * Math.PI * 22 * (1 - pct / 100)}`}
                          style={{ transition: 'stroke-dashoffset 1s ease' }}
                        />
                      </svg>
                      <span className="absolute text-sm font-bold">{dim.value}</span>
                    </div>
                  </div>
                  <Progress value={pct} className="h-1.5" style={{ '--tw-progress-fill': meta.color } as React.CSSProperties} />
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* 2×2 Quadrant Matrix */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Matriz de Quadrantes</CardTitle>
          <p className="text-xs text-muted-foreground">Posicionamento cultural da organização</p>
        </CardHeader>
        <CardContent>
          <div className="relative w-full aspect-square max-w-sm mx-auto border border-border rounded-xl overflow-hidden">
            {/* Quadrant cells */}
            {(Object.entries(QUADRANT_META) as [Quadrant, typeof QUADRANT_META[Quadrant]][]).map(([q, m]) => {
              const isActive = diagnosis.quadrant === q
              const pos = QUADRANT_POSITIONS[q]
              const isRight = pos.x === '75%'
              const isBottom = pos.y === '75%'
              return (
                <div
                  key={q}
                  className={cn(
                    'absolute w-1/2 h-1/2 flex items-end p-2 transition-colors',
                    isActive ? '' : 'opacity-40'
                  )}
                  style={{
                    top: isBottom ? '50%' : 0,
                    left: isRight ? '50%' : 0,
                    backgroundColor: isActive ? `${m.color}20` : undefined,
                  }}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: m.color }}>
                    {m.icon} {q}
                  </span>
                </div>
              )
            })}

            {/* Grid lines */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-border" />
              <div className="absolute top-1/2 left-0 right-0 h-px bg-border" />
            </div>

            {/* Axis labels */}
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground font-medium">Formalização →</div>
            <div className="absolute left-1 top-1/2 -translate-y-1/2 -rotate-90 text-[9px] text-muted-foreground font-medium">Centralização →</div>

            {/* Current position dot */}
            <div
              className="absolute w-4 h-4 rounded-full border-2 border-white shadow-lg z-10 -translate-x-1/2 -translate-y-1/2 transition-all"
              style={{
                backgroundColor: meta.color,
                left: `calc(${(diagnosis.formalization / 5) * 100}%)`,
                top: `calc(${(1 - diagnosis.centralization / 5) * 100}%)`,
              }}
            />
          </div>
          <div className="flex justify-center gap-4 mt-4 flex-wrap">
            {(Object.entries(QUADRANT_META) as [Quadrant, typeof QUADRANT_META[Quadrant]][]).map(([q, m]) => (
              <div key={q} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                {q}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Relatório com IA (Gemini / ReportGenerator) */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />Relatório com IA
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Análise textual gerada por IA a partir dos indicadores calculados. Os cálculos e o quadrante permanecem determinísticos.
              </p>
            </div>
            <Button
              variant={diagnosis.ai_report ? 'outline' : 'default'}
              size="sm"
              className="gap-2 shrink-0"
              onClick={() => reportMutation.mutate()}
              disabled={reportMutation.isPending}
            >
              {reportMutation.isPending ? (
                <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-current border-t-transparent" />
              ) : diagnosis.ai_report ? (
                <RefreshCw className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {diagnosis.ai_report ? 'Regenerar' : 'Gerar relatório'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {reportMutation.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : diagnosis.ai_report ? (
            <div className="rounded-lg border border-border bg-muted/20 p-4">
              <Markdown content={diagnosis.ai_report} />
              {diagnosis.ai_report_generated_at && (
                <p className="text-[11px] text-muted-foreground mt-3 pt-3 border-t border-border">
                  Gerado em {format(new Date(diagnosis.ai_report_generated_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground gap-2 text-center">
              <Sparkles className="w-8 h-8 opacity-20" />
              <p className="text-sm">Nenhum relatório gerado ainda.</p>
              <p className="text-xs max-w-md">Gere uma análise completa com diagnóstico, barreiras à transformação digital e ações práticas sugeridas.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommendations */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Recomendações</h2>
            <p className="text-xs text-muted-foreground">{diagnosis.recommendations.length} recomendação{diagnosis.recommendations.length !== 1 ? 's' : ''}</p>
          </div>
          <Button size="sm" className="gap-2" onClick={() => setAddRecOpen(true)}>
            <Plus className="w-3.5 h-3.5" />Adicionar
          </Button>
        </div>
        {diagnosis.recommendations.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-3">
            <Lightbulb className="w-8 h-8 opacity-20" />
            <p className="text-sm">Nenhuma recomendação ainda</p>
            <Button size="sm" variant="outline" onClick={() => setAddRecOpen(true)} className="gap-2">
              <Plus className="w-3.5 h-3.5" />Primeira recomendação
            </Button>
          </Card>
        ) : (
          <div className="space-y-2">
            {diagnosis.recommendations.map((rec, i) => {
              const expanded = expandedRecs.has(rec.id)
              const isLong = rec.text.length > 120
              return (
                <Card key={rec.id} className="group">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex items-center justify-center w-7 h-7 rounded-lg shrink-0 mt-0.5" style={{ backgroundColor: `${meta.color}20` }}>
                        <Lightbulb className="w-4 h-4" style={{ color: meta.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm leading-relaxed text-foreground', !expanded && isLong && 'line-clamp-2')}>
                          {rec.text}
                        </p>
                        {isLong && (
                          <button
                            onClick={() => toggleRec(rec.id)}
                            className="text-xs text-primary mt-1 flex items-center gap-0.5 hover:underline"
                          >
                            {expanded ? 'Ver menos' : 'Ver mais'}
                            <ChevronDown className={cn('w-3 h-3 transition-transform', expanded && 'rotate-180')} />
                          </button>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={() => setDeleteRecTarget(rec)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Recommendation Dialog */}
      <Dialog open={addRecOpen} onOpenChange={setAddRecOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Recomendação</DialogTitle>
            <DialogDescription>Escreva uma recomendação baseada no diagnóstico cultural.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Recomendação <span className="text-destructive">*</span></Label>
            <Textarea
              placeholder="Descreva a recomendação de melhoria cultural..."
              rows={4}
              value={recText}
              onChange={(e) => setRecText(e.target.value)}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setAddRecOpen(false)}>Cancelar</Button>
            <Button disabled={!recText.trim() || addRecMutation.isPending} onClick={() => addRecMutation.mutate()}>
              {addRecMutation.isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2" />}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteRecTarget} onOpenChange={(open) => !open && setDeleteRecTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir recomendação?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteRecTarget && deleteRecMutation.mutate(deleteRecTarget.id)} className="bg-destructive hover:bg-destructive/90 text-white">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
