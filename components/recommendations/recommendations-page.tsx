'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { Plus, Search, Lightbulb, Trash2, MoreHorizontal, ExternalLink, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { QuadrantBadge } from '@/components/ui/quadrant-badge'
import { TableSkeleton } from '@/components/ui/skeletons'
import { getCulturalDiagnoses, createRecommendation, deleteRecommendation, type CulturalDiagnosis, type Recommendation, type Quadrant } from '@/lib/api'
import { getQuadrantMeta, QUADRANT_META } from '@/lib/quadrants'
import { cn } from '@/lib/utils'

export default function RecommendationsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [filterQuadrant, setFilterQuadrant] = useState<string>('all')
  const [addRecOpen, setAddRecOpen] = useState(false)
  const [selectedDiagnosis, setSelectedDiagnosis] = useState('')
  const [recText, setRecText] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<{ rec: Recommendation; diagnosisId: string } | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['cultural-diagnoses-for-recs'],
    queryFn: () => getCulturalDiagnoses({ limit: '100' }),
  })

  const diagnoses = data?.results ?? []

  // Flatten all recommendations with their diagnosis context
  const allRecommendations = diagnoses.flatMap(d => 
    d.recommendations.map(r => ({
      ...r,
      diagnosisId: d.id,
      diagnosisName: d.name ?? `Diagnóstico ${d.id.slice(0, 8)}`,
      quadrant: d.quadrant,
    }))
  )

  // Filter recommendations
  const filteredRecommendations = allRecommendations.filter(r => {
    const matchesSearch = search === '' || 
      r.text.toLowerCase().includes(search.toLowerCase()) ||
      r.diagnosisName.toLowerCase().includes(search.toLowerCase())
    const matchesQuadrant = filterQuadrant === 'all' || r.quadrant === filterQuadrant
    return matchesSearch && matchesQuadrant
  })

  // Group by quadrant for stats
  const recsByQuadrant = allRecommendations.reduce((acc, r) => {
    acc[r.quadrant] = (acc[r.quadrant] || 0) + 1
    return acc
  }, {} as Record<Quadrant, number>)

  const addRecMutation = useMutation({
    mutationFn: () => createRecommendation({ diagnosis: selectedDiagnosis, text: recText }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cultural-diagnoses-for-recs'] })
      toast.success('Recomendação adicionada!')
      setAddRecOpen(false)
      setRecText('')
      setSelectedDiagnosis('')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteRecMutation = useMutation({
    mutationFn: (recId: string) => deleteRecommendation(recId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cultural-diagnoses-for-recs'] })
      toast.success('Recomendação excluída.')
      setDeleteTarget(null)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recomendações</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{allRecommendations.length} recomendação{allRecommendations.length !== 1 ? 's' : ''} cadastrada{allRecommendations.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setAddRecOpen(true)} className="gap-2 shrink-0">
          <Plus className="w-4 h-4" />Nova Recomendação
        </Button>
      </div>

      {/* Stats by Quadrant */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(Object.keys(QUADRANT_META) as Quadrant[]).map(q => {
          const meta = getQuadrantMeta(q)!
          const count = recsByQuadrant[q] || 0
          return (
            <Card 
              key={q} 
              className={cn(
                'cursor-pointer transition-all hover:shadow-md',
                filterQuadrant === q && 'ring-2 ring-primary'
              )}
              onClick={() => setFilterQuadrant(filterQuadrant === q ? 'all' : q)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div 
                    className="flex items-center justify-center w-10 h-10 rounded-lg text-xl"
                    style={{ backgroundColor: `${meta.color}20` }}
                  >
                    {meta.icon}
                  </div>
                  <div>
                    <p className="text-lg font-bold">{count}</p>
                    <p className="text-xs text-muted-foreground">{q}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar recomendações..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={filterQuadrant} onValueChange={setFilterQuadrant}>
          <SelectTrigger className="w-40">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Quadrante" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(Object.keys(QUADRANT_META) as Quadrant[]).map(q => (
              <SelectItem key={q} value={q}>{q}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Recommendations List */}
      {isLoading ? (
        <div className="p-6"><TableSkeleton rows={6} cols={4} /></div>
      ) : filteredRecommendations.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
          <Lightbulb className="w-10 h-10 opacity-20" />
          <p className="text-sm font-medium">
            {allRecommendations.length === 0 
              ? 'Nenhuma recomendação cadastrada' 
              : 'Nenhuma recomendação encontrada com os filtros atuais'}
          </p>
          {allRecommendations.length === 0 && (
            <Button size="sm" onClick={() => setAddRecOpen(true)} className="gap-2">
              <Plus className="w-3.5 h-3.5" />Adicionar recomendação
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredRecommendations.map((rec) => {
            const meta = getQuadrantMeta(rec.quadrant)!
            return (
              <Card key={rec.id} className="group">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div 
                      className="flex items-center justify-center w-10 h-10 rounded-lg shrink-0 text-xl"
                      style={{ backgroundColor: `${meta.color}15` }}
                    >
                      {meta.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <QuadrantBadge quadrant={rec.quadrant} size="sm" />
                        <Link 
                          href={`/diagnoses/${rec.diagnosisId}`}
                          className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                        >
                          {rec.diagnosisName}
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">{rec.text}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 shrink-0">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/diagnoses/${rec.diagnosisId}`} className="flex items-center gap-2">
                            <ExternalLink className="w-3.5 h-3.5" />Ver diagnóstico
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => setDeleteTarget({ rec, diagnosisId: rec.diagnosisId })} 
                          className="gap-2 text-destructive focus:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add Recommendation Dialog */}
      <Dialog open={addRecOpen} onOpenChange={setAddRecOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Recomendação</DialogTitle>
            <DialogDescription>Adicione uma recomendação vinculada a um diagnóstico cultural.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Diagnóstico <span className="text-destructive">*</span></Label>
              <Select value={selectedDiagnosis} onValueChange={setSelectedDiagnosis}>
                <SelectTrigger><SelectValue placeholder="Selecione um diagnóstico" /></SelectTrigger>
                <SelectContent>
                  {diagnoses.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      <div className="flex items-center gap-2">
                        <span>{d.name ?? `Diagnóstico ${d.id.slice(0, 8)}`}</span>
                        <Badge variant="outline" className="text-[10px]">{d.quadrant}</Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Recomendação <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="Descreva a recomendação de melhoria cultural..."
                rows={4}
                value={recText}
                onChange={(e) => setRecText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setAddRecOpen(false)}>Cancelar</Button>
            <Button 
              disabled={!selectedDiagnosis || !recText.trim() || addRecMutation.isPending} 
              onClick={() => addRecMutation.mutate()}
            >
              {addRecMutation.isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2" />}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir recomendação?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteTarget && deleteRecMutation.mutate(deleteTarget.rec.id)} 
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
