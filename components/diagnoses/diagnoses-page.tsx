'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { Plus, Search, Eye, Trash2, MoreHorizontal, Stethoscope } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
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
import { Label } from '@/components/ui/label'
import { QuadrantBadge } from '@/components/ui/quadrant-badge'
import { TableSkeleton } from '@/components/ui/skeletons'
import {
  getCulturalDiagnoses, deleteCulturalDiagnosis, createCulturalDiagnosis,
  type CulturalDiagnosis,
} from '@/lib/api'

export default function DiagnosesPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState<CulturalDiagnosis | null>(null)
  const [newDiagnosisOpen, setNewDiagnosisOpen] = useState(false)
  const [diagnosisName, setDiagnosisName] = useState('')
  const PAGE_SIZE = 20

  const { data, isLoading } = useQuery({
    queryKey: ['cultural-diagnoses-list', page],
    queryFn: () => getCulturalDiagnoses({ limit: String(PAGE_SIZE), offset: String((page - 1) * PAGE_SIZE) }),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCulturalDiagnosis,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cultural-diagnoses-list'] })
      qc.invalidateQueries({ queryKey: ['cultural-diagnoses'] })
      toast.success('Diagnóstico excluído.')
      setDeleteTarget(null)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const createMutation = useMutation({
    mutationFn: () => createCulturalDiagnosis({ name: diagnosisName }),
    onSuccess: (d) => {
      qc.invalidateQueries({ queryKey: ['cultural-diagnoses-list'] })
      qc.invalidateQueries({ queryKey: ['cultural-diagnoses'] })
      toast.success('Diagnóstico gerado com sucesso!')
      setNewDiagnosisOpen(false)
      setDiagnosisName('')
      window.location.href = `/diagnoses/${d.id}`
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const items = data?.results ?? []
  const totalPages = Math.ceil((data?.count ?? 0) / PAGE_SIZE)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Diagnósticos Culturais</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{data?.count ?? 0} diagnóstico{(data?.count ?? 0) !== 1 ? 's' : ''} gerado{(data?.count ?? 0) !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setNewDiagnosisOpen(true)} className="gap-2 shrink-0">
          <Plus className="w-4 h-4" />Novo Diagnóstico
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6"><TableSkeleton rows={6} cols={7} /></div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <Stethoscope className="w-10 h-10 opacity-20" />
              <p className="text-sm font-medium">Nenhum diagnóstico disponível</p>
              <Button size="sm" onClick={() => setNewDiagnosisOpen(true)} className="gap-2">
                <Plus className="w-3.5 h-3.5" />Gerar diagnóstico
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {['Nome', 'Centralização', 'Formalização', 'Inovação', 'Quadrante', 'Recomendações', 'Data', 'Ações'].map(h => (
                      <th key={h} className={`text-left text-xs text-muted-foreground font-medium px-4 py-3 ${h === 'Ações' ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((d) => (
                    <tr key={d.id} className="hover:bg-accent/30 transition-colors group">
                      <td className="px-4 py-3">
                        <Link href={`/diagnoses/${d.id}`} className="font-medium hover:text-primary transition-colors">
                          {d.name ?? `Diagnóstico ${d.id.slice(0, 8)}`}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{d.centralization}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.formalization}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d.innovation}</td>
                      <td className="px-4 py-3"><QuadrantBadge quadrant={d.quadrant} size="sm" /></td>
                      <td className="px-4 py-3 text-muted-foreground">{d.recommendations.length}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{format(new Date(d.created_at), 'd MMM yyyy', { locale: ptBR })}</td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100"><MoreHorizontal className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild><Link href={`/diagnoses/${d.id}`} className="flex items-center gap-2"><Eye className="w-3.5 h-3.5" />Ver detalhes</Link></DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeleteTarget(d)} className="gap-2 text-destructive focus:text-destructive"><Trash2 className="w-3.5 h-3.5" />Excluir</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">Página {page} de {totalPages}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Anterior</Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Próxima</Button>
            </div>
          </div>
        )}
      </Card>

      {/* New Diagnosis Dialog */}
      <Dialog open={newDiagnosisOpen} onOpenChange={setNewDiagnosisOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gerar Diagnóstico Cultural</DialogTitle>
            <DialogDescription>Crie um novo diagnóstico cultural com base nas respostas coletadas.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Nome do Diagnóstico <span className="text-destructive">*</span></Label>
            <Input 
              placeholder="Ex: Diagnóstico Q1 2026" 
              value={diagnosisName}
              onChange={(e) => setDiagnosisName(e.target.value)}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setNewDiagnosisOpen(false)}>Cancelar</Button>
            <Button disabled={!diagnosisName.trim() || createMutation.isPending} onClick={() => createMutation.mutate()}>
              {createMutation.isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2" />}
              Gerar Diagnóstico
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir diagnóstico?</AlertDialogTitle>
            <AlertDialogDescription>Tem certeza que deseja excluir este diagnóstico?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)} className="bg-destructive hover:bg-destructive/90 text-white">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
