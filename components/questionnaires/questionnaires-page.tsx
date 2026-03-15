'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Eye, ClipboardList, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle,
} from '@/components/ui/sheet'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { TableSkeleton } from '@/components/ui/skeletons'
import {
  getQuestionnaires, createQuestionnaire, updateQuestionnaire, deleteQuestionnaire,
  toggleQuestionnaireActive, getOrganizations, syncFixedQuestionnaire, type Questionnaire,
} from '@/lib/api'

const schema = z.object({
  title: z.string().min(3, 'Título obrigatório'),
  organization: z.string().min(1, 'Selecione uma organização'),
})
type FormValues = z.infer<typeof schema>

export default function QuestionnairesPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Questionnaire | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Questionnaire | null>(null)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 20

  const { data, isLoading } = useQuery({
    queryKey: ['questionnaires-list', search, page],
    queryFn: () => getQuestionnaires({ search, limit: String(PAGE_SIZE), offset: String((page - 1) * PAGE_SIZE) }),
  })

  const { data: orgsData } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => getOrganizations(),
  })
  const defaultOrganizationId = orgsData?.results?.[0]?.id

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { title: '', organization: '' } })

  const createMutation = useMutation({
    mutationFn: createQuestionnaire,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['questionnaires-list'] }); toast.success('Questionário criado!'); setSheetOpen(false); form.reset() },
    onError: (e: Error) => toast.error(e.message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Questionnaire> }) => updateQuestionnaire(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['questionnaires-list'] }); toast.success('Questionário atualizado!'); setSheetOpen(false); setEditTarget(null); form.reset() },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteQuestionnaire,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['questionnaires-list'] }); toast.success('Questionário excluído.'); setDeleteTarget(null) },
    onError: (e: Error) => toast.error(e.message),
  })

  const toggleMutation = useMutation({
    mutationFn: toggleQuestionnaireActive,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['questionnaires-list'] }); toast.success('Status atualizado!') },
    onError: (e: Error) => toast.error(e.message),
  })

  const syncFixedMutation = useMutation({
    mutationFn: (organizationId: string) => syncFixedQuestionnaire(organizationId),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ['questionnaires-list'] })
      toast.success(
        `Questionario fixo sincronizado: ${result.created_questions} criadas, ${result.updated_questions} atualizadas, ${result.removed_questions} removidas.`
      )
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const openCreate = () => { setEditTarget(null); form.reset({ title: '', organization: '' }); setSheetOpen(true) }
  const openEdit = (q: Questionnaire) => { setEditTarget(q); form.reset({ title: q.title, organization: q.organization }); setSheetOpen(true) }
  const onSubmit = (values: FormValues) => {
    if (editTarget) updateMutation.mutate({ id: editTarget.id, data: { title: values.title } })
    else createMutation.mutate(values)
  }

  const items = data?.results ?? []
  const totalPages = Math.ceil((data?.count ?? 0) / PAGE_SIZE)
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Questionários</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{data?.count ?? 0} questionário{(data?.count ?? 0) !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={!defaultOrganizationId || syncFixedMutation.isPending}
            onClick={() => defaultOrganizationId && syncFixedMutation.mutate(defaultOrganizationId)}
          >
            {syncFixedMutation.isPending ? 'Sincronizando...' : 'Sincronizar Questionario Fixo'}
          </Button>
          <Button onClick={openCreate} className="gap-2 shrink-0"><Plus className="w-4 h-4" />Novo Questionário</Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar questionários..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} className="pl-9" />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6"><TableSkeleton rows={6} cols={5} /></div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <ClipboardList className="w-10 h-10 opacity-20" />
              <p className="text-sm font-medium">Nenhum questionário encontrado</p>
              {!search && <Button size="sm" onClick={openCreate} className="gap-2"><Plus className="w-3.5 h-3.5" />Criar questionário</Button>}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {['Título', 'Organização', 'Status', 'Questões', 'Criado em', 'Ações'].map(h => (
                      <th key={h} className={`text-left text-xs text-muted-foreground font-medium px-4 py-3 ${h === 'Ações' ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((q) => (
                    <tr key={q.id} className="hover:bg-accent/30 transition-colors group">
                      <td className="px-4 py-3">
                        <Link href={`/questionnaires/${q.id}`} className="font-medium hover:text-primary transition-colors">{q.title}</Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-sm">{q.organization_name ?? q.organization}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Switch checked={q.is_active} onCheckedChange={() => toggleMutation.mutate(q.id)} aria-label="Toggle ativo" className="scale-90" />
                          <Badge variant={q.is_active ? 'default' : 'secondary'} className="text-xs">{q.is_active ? 'Ativo' : 'Inativo'}</Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{q.questions_count}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{format(new Date(q.created_at), 'd MMM yyyy', { locale: ptBR })}</td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100"><MoreHorizontal className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild><Link href={`/questionnaires/${q.id}`} className="flex items-center gap-2"><Eye className="w-3.5 h-3.5" />Ver detalhes</Link></DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(q)} className="gap-2"><Pencil className="w-3.5 h-3.5" />Editar</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDeleteTarget(q)} className="gap-2 text-destructive focus:text-destructive"><Trash2 className="w-3.5 h-3.5" />Excluir</DropdownMenuItem>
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
            <p className="text-xs text-muted-foreground">Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data?.count ?? 0)} de {data?.count ?? 0}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Anterior</Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Próxima</Button>
            </div>
          </div>
        )}
      </Card>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editTarget ? 'Editar Questionário' : 'Novo Questionário'}</SheetTitle>
            <SheetDescription>{editTarget ? 'Atualize os dados do questionário.' : 'Crie um novo questionário para uma organização.'}</SheetDescription>
          </SheetHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label htmlFor="q-title">Título <span className="text-destructive">*</span></Label>
              <Input id="q-title" placeholder="Ex: Pesquisa Cultural 2025" {...form.register('title')} />
              {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
            </div>
            {!editTarget && (
              <div className="space-y-2">
                <Label>Organização <span className="text-destructive">*</span></Label>
                <Select onValueChange={(v) => form.setValue('organization', v)} value={form.watch('organization')}>
                  <SelectTrigger><SelectValue placeholder="Selecione uma organização" /></SelectTrigger>
                  <SelectContent>
                    {(orgsData?.results ?? []).map((o) => (
                      <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.organization && <p className="text-xs text-destructive">{form.formState.errors.organization.message}</p>}
              </div>
            )}
            <SheetFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setSheetOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2" />}
                {editTarget ? 'Salvar' : 'Criar'}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir questionário?</AlertDialogTitle>
            <AlertDialogDescription>Tem certeza que deseja excluir <strong>{deleteTarget?.title}</strong>?</AlertDialogDescription>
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
