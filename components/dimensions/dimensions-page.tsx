'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { TableSkeleton } from '@/components/ui/skeletons'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { getDimensions, createDimension, updateDimension, deleteDimension, type Dimension } from '@/lib/api'

const schema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  weight: z.coerce.number().min(0.1).max(10),
})
type FormValues = z.infer<typeof schema>

export default function DimensionsPage() {
  const qc = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Dimension | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Dimension | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['dimensions'],
    queryFn: () => getDimensions(),
  })

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '', weight: 1 } })

  const createMutation = useMutation({
    mutationFn: createDimension,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dimensions'] }); toast.success('Dimensão criada!'); setModalOpen(false); form.reset() },
    onError: (e: Error) => toast.error(e.message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Dimension> }) => updateDimension(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dimensions'] }); toast.success('Dimensão atualizada!'); setModalOpen(false); setEditTarget(null); form.reset() },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteDimension,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dimensions'] }); toast.success('Dimensão excluída.'); setDeleteTarget(null) },
    onError: (e: Error) => toast.error(e.message),
  })

  const openCreate = () => { setEditTarget(null); form.reset({ name: '', weight: 1 }); setModalOpen(true) }
  const openEdit = (d: Dimension) => { setEditTarget(d); form.reset({ name: d.name, weight: d.weight }); setModalOpen(true) }
  const onSubmit = (values: FormValues) => {
    if (editTarget) updateMutation.mutate({ id: editTarget.id, data: values })
    else createMutation.mutate(values)
  }

  const items = data?.results ?? []
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dimensões</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{items.length} dimensões cadastradas</p>
        </div>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />Nova Dimensão</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6"><TableSkeleton rows={4} cols={4} /></div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <Layers className="w-10 h-10 opacity-20" />
              <p className="text-sm">Nenhuma dimensão cadastrada</p>
              <Button size="sm" onClick={openCreate} className="gap-2"><Plus className="w-3.5 h-3.5" />Criar dimensão</Button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {['Nome', 'Peso', 'Questões', 'Ações'].map(h => (
                    <th key={h} className={`text-left text-xs text-muted-foreground font-medium px-4 py-3 ${h === 'Ações' ? 'text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((dim) => (
                  <tr key={dim.id} className="hover:bg-accent/30 transition-colors group">
                    <td className="px-4 py-3 font-medium">{dim.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{dim.weight}</td>
                    <td className="px-4 py-3 text-muted-foreground">{dim.questions_count}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(dim)}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteTarget(dim)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editTarget ? 'Editar Dimensão' : 'Nova Dimensão'}</DialogTitle>
            <DialogDescription>Defina o nome e peso da dimensão cultural.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome <span className="text-destructive">*</span></Label>
              <Input placeholder="Ex: Centralização" {...form.register('name')} />
              {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Peso (0.1 – 10) <span className="text-destructive">*</span></Label>
              <Input type="number" step="0.1" min="0.1" max="10" {...form.register('weight')} />
              {form.formState.errors.weight && <p className="text-xs text-destructive">{form.formState.errors.weight.message}</p>}
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2" />}
                {editTarget ? 'Salvar' : 'Criar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir dimensão?</AlertDialogTitle>
            <AlertDialogDescription>Tem certeza que deseja excluir <strong>{deleteTarget?.name}</strong>?</AlertDialogDescription>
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
