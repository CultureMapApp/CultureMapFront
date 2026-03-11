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
import {
  Plus, Search, MoreHorizontal, Pencil, Trash2, Eye, Building2, ArrowUpDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { QuadrantBadge } from '@/components/ui/quadrant-badge'
import { TableSkeleton } from '@/components/ui/skeletons'
import {
  getOrganizations,
  createOrganization,
  updateOrganization,
  deleteOrganization,
  type Organization,
} from '@/lib/api'

const orgSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(200),
})
type OrgFormValues = z.infer<typeof orgSchema>

export default function OrganizationsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Organization | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 20

  const { data, isLoading } = useQuery({
    queryKey: ['organizations', search, page],
    queryFn: () =>
      getOrganizations({
        search,
        limit: String(PAGE_SIZE),
        offset: String((page - 1) * PAGE_SIZE),
      }),
  })

  const form = useForm<OrgFormValues>({
    resolver: zodResolver(orgSchema),
    defaultValues: { name: '' },
  })

  const createMutation = useMutation({
    mutationFn: createOrganization,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] })
      toast.success('Organização criada com sucesso!')
      setSheetOpen(false)
      form.reset()
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name: string } }) =>
      updateOrganization(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] })
      toast.success('Organização atualizada!')
      setSheetOpen(false)
      setEditTarget(null)
      form.reset()
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteOrganization,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] })
      toast.success('Organização excluída.')
      setDeleteTarget(null)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const openCreate = () => {
    setEditTarget(null)
    form.reset({ name: '' })
    setSheetOpen(true)
  }

  const openEdit = (org: Organization) => {
    setEditTarget(org)
    form.reset({ name: org.name })
    setSheetOpen(true)
  }

  const onSubmit = (values: OrgFormValues) => {
    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const orgs = data?.results ?? []
  const totalPages = Math.ceil((data?.count ?? 0) / PAGE_SIZE)
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organizações</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {data?.count ?? 0} organização{(data?.count ?? 0) !== 1 ? 's' : ''} cadastrada{(data?.count ?? 0) !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 shrink-0">
          <Plus className="w-4 h-4" />
          Nova Organização
        </Button>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar organizações..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="icon" aria-label="Ordenar">
          <ArrowUpDown className="w-4 h-4" />
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6">
              <TableSkeleton rows={6} cols={5} />
            </div>
          ) : orgs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <Building2 className="w-10 h-10 opacity-20" />
              <p className="text-sm font-medium">Nenhuma organização encontrada</p>
              {!search && (
                <Button size="sm" onClick={openCreate} className="gap-2">
                  <Plus className="w-3.5 h-3.5" />
                  Criar primeira organização
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Nome</th>
                    <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Setores</th>
                    <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Questionários</th>
                    <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Último Quadrante</th>
                    <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Criado em</th>
                    <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orgs.map((org) => (
                    <tr key={org.id} className="hover:bg-accent/30 transition-colors group">
                      <td className="px-4 py-3">
                        <Link
                          href={`/organizations/${org.id}`}
                          className="font-medium text-foreground hover:text-primary transition-colors"
                        >
                          {org.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{org.sectors_count}</td>
                      <td className="px-4 py-3 text-muted-foreground">{org.questionnaires_count}</td>
                      <td className="px-4 py-3">
                        <QuadrantBadge quadrant={org.latest_quadrant} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {format(new Date(org.created_at), 'd MMM yyyy', { locale: ptBR })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/organizations/${org.id}`} className="flex items-center gap-2">
                                <Eye className="w-3.5 h-3.5" /> Ver detalhes
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(org)} className="gap-2">
                              <Pencil className="w-3.5 h-3.5" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setDeleteTarget(org)}
                              className="gap-2 text-destructive focus:text-destructive"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Excluir
                            </DropdownMenuItem>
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data?.count ?? 0)} de {data?.count ?? 0}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                Anterior
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                Próxima
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editTarget ? 'Editar Organização' : 'Nova Organização'}</SheetTitle>
            <SheetDescription>
              {editTarget ? 'Atualize as informações da organização.' : 'Cadastre uma nova organização na plataforma.'}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label htmlFor="org-name">
                Nome da organização <span className="text-destructive">*</span>
              </Label>
              <Input
                id="org-name"
                placeholder="Ex: Empresa ABC Ltda"
                {...form.register('name')}
                aria-invalid={!!form.formState.errors.name}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <SheetFooter className="mt-6 gap-2">
              <Button type="button" variant="outline" onClick={() => setSheetOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending} className="gap-2">
                {isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />}
                {editTarget ? 'Salvar alterações' : 'Criar organização'}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir organização?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{deleteTarget?.name}</strong>? Esta ação não pode ser desfeita e todos os dados relacionados serão perdidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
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
