'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Building2, ArrowLeft, Layers, ClipboardList, Stethoscope,
  Plus, Pencil, Trash2, MoreHorizontal, ToggleLeft, ToggleRight,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { QuadrantBadge } from '@/components/ui/quadrant-badge'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  getOrganization,
  getSectors,
  getQuestionnaires,
  getCulturalDiagnoses,
  createSector,
  deleteSector,
  toggleQuestionnaireActive,
  type Sector,
} from '@/lib/api'
import { getQuadrantMeta } from '@/lib/quadrants'

const sectorSchema = z.object({ name: z.string().min(2, 'Nome obrigatório') })
type SectorForm = z.infer<typeof sectorSchema>

export default function OrganizationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [sectorSheetOpen, setSectorSheetOpen] = useState(false)
  const [deleteSectorTarget, setDeleteSectorTarget] = useState<Sector | null>(null)

  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ['organization', id],
    queryFn: () => getOrganization(id),
  })

  const { data: sectorsData } = useQuery({
    queryKey: ['sectors', id],
    queryFn: () => getSectors({ organization: id }),
  })

  const { data: questionnairesData } = useQuery({
    queryKey: ['questionnaires', id],
    queryFn: () => getQuestionnaires({ organization: id }),
  })

  const { data: diagnosesData } = useQuery({
    queryKey: ['diagnoses', id],
    queryFn: () => getCulturalDiagnoses({ organization: id }),
  })

  const sectorForm = useForm<SectorForm>({
    resolver: zodResolver(sectorSchema),
    defaultValues: { name: '' },
  })

  const createSectorMutation = useMutation({
    mutationFn: (data: SectorForm) => createSector({ name: data.name, organization: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sectors', id] })
      queryClient.invalidateQueries({ queryKey: ['organization', id] })
      toast.success('Setor criado!')
      setSectorSheetOpen(false)
      sectorForm.reset()
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteSectorMutation = useMutation({
    mutationFn: deleteSector,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sectors', id] })
      queryClient.invalidateQueries({ queryKey: ['organization', id] })
      toast.success('Setor excluído.')
      setDeleteSectorTarget(null)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const toggleMutation = useMutation({
    mutationFn: toggleQuestionnaireActive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questionnaires', id] })
      toast.success('Status do questionário atualizado!')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (orgLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (!org) return <div className="text-muted-foreground">Organização não encontrada.</div>

  const latestDiagnosis = diagnosesData?.results?.[0]
  const quadrantMeta = getQuadrantMeta(latestDiagnosis?.quadrant)

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()} aria-label="Voltar">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{org.name}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Detalhes da organização</p>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="sectors">Setores ({sectorsData?.count ?? 0})</TabsTrigger>
          <TabsTrigger value="questionnaires">Questionários ({questionnairesData?.count ?? 0})</TabsTrigger>
          <TabsTrigger value="diagnoses">Diagnósticos ({diagnosesData?.count ?? 0})</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Informações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="font-medium">{org.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="space-y-0.5">
                    <p className="text-muted-foreground text-xs">Setores</p>
                    <p className="font-medium">{org.sectors_count}</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-muted-foreground text-xs">Questionários</p>
                    <p className="font-medium">{org.questionnaires_count}</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-muted-foreground text-xs">Criada em</p>
                    <p className="font-medium">{format(new Date(org.created_at), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Latest Diagnosis */}
            {latestDiagnosis && quadrantMeta ? (
              <Card className={`${quadrantMeta.bgColor} ${quadrantMeta.borderColor} border-2`}>
                <CardHeader className="pb-2">
                  <CardTitle className={`text-sm font-medium ${quadrantMeta.textColor}`}>
                    Último Diagnóstico Cultural
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{quadrantMeta.icon}</span>
                    <div>
                      <p className={`text-2xl font-bold ${quadrantMeta.textColor}`}>{quadrantMeta.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(latestDiagnosis.created_at), 'd MMM yyyy', { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: 'Centralização', value: latestDiagnosis.centralization },
                      { label: 'Formalização', value: latestDiagnosis.formalization },
                      { label: 'Inovação', value: latestDiagnosis.innovation },
                    ].map((dim) => (
                      <div key={dim.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{dim.label}</span>
                          <span className="font-medium">{dim.value}/5</span>
                        </div>
                        <Progress value={(dim.value / 5) * 100} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                  <Button size="sm" variant="outline" asChild className={`w-full ${quadrantMeta.borderColor}`}>
                    <Link href={`/diagnoses/${latestDiagnosis.id}`}>Ver diagnóstico completo</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="flex items-center justify-center bg-muted/30">
                <CardContent className="text-center py-10">
                  <Stethoscope className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Nenhum diagnóstico disponível</p>
                  <Button size="sm" className="mt-3" asChild>
                    <Link href="/diagnoses">Gerar diagnóstico</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Sectors */}
        <TabsContent value="sectors" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button size="sm" className="gap-2" onClick={() => { sectorForm.reset(); setSectorSheetOpen(true) }}>
              <Plus className="w-3.5 h-3.5" /> Adicionar Setor
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(sectorsData?.results ?? []).map((sector) => (
              <Card key={sector.id} className="group hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-start justify-between">
                  <div className="space-y-2">
                    <p className="font-medium">{sector.name}</p>
                    <p className="text-xs text-muted-foreground">{sector.answers_count} respostas</p>
                    <QuadrantBadge quadrant={sector.sector_quadrant} size="sm" />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/sectors/${sector.id}`} className="flex items-center gap-2">
                          <Layers className="w-3.5 h-3.5" /> Ver setor
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="gap-2 text-destructive focus:text-destructive"
                        onClick={() => setDeleteSectorTarget(sector)}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Questionnaires */}
        <TabsContent value="questionnaires" className="mt-4 space-y-3">
          <div className="flex justify-end">
            <Button size="sm" asChild className="gap-2">
              <Link href="/questionnaires"><Plus className="w-3.5 h-3.5" /> Novo Questionário</Link>
            </Button>
          </div>
          {(questionnairesData?.results ?? []).map((q) => (
            <Card key={q.id} className="group">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <Link href={`/questionnaires/${q.id}`} className="font-medium hover:text-primary transition-colors">
                    {q.title}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {q.questions_count} questões · Criado em {format(new Date(q.created_at), 'd MMM yyyy', { locale: ptBR })}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant={q.is_active ? 'default' : 'secondary'} className="text-xs">
                    {q.is_active ? 'Ativo' : 'Inativo'}
                  </Badge>
                  <Switch
                    checked={q.is_active}
                    onCheckedChange={() => toggleMutation.mutate(q.id)}
                    aria-label={`${q.is_active ? 'Desativar' : 'Ativar'} questionário`}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Diagnoses */}
        <TabsContent value="diagnoses" className="mt-4 space-y-3">
          {(diagnosesData?.results ?? []).map((d, i) => {
            const meta = getQuadrantMeta(d.quadrant)
            return (
              <Card key={d.id} className={`border-l-4 ${meta?.borderColor ?? 'border-l-border'}`}>
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{meta?.icon ?? '—'}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <QuadrantBadge quadrant={d.quadrant} />
                        {i === 0 && <Badge variant="outline" className="text-xs">Mais recente</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        C:{d.centralization} · F:{d.formalization} · I:{d.innovation} · {d.recommendations.length} recomendações
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <p className="text-xs text-muted-foreground hidden sm:block">
                      {format(new Date(d.created_at), 'd MMM yyyy', { locale: ptBR })}
                    </p>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/diagnoses/${d.id}`}>Ver</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {(diagnosesData?.results ?? []).length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
              <Stethoscope className="w-8 h-8 opacity-20" />
              <p className="text-sm">Nenhum diagnóstico gerado</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Sector Sheet */}
      <Sheet open={sectorSheetOpen} onOpenChange={setSectorSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Novo Setor</SheetTitle>
            <SheetDescription>Adicione um setor a {org.name}</SheetDescription>
          </SheetHeader>
          <form onSubmit={sectorForm.handleSubmit((v) => createSectorMutation.mutate(v))} className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label htmlFor="sector-name">Nome do setor <span className="text-destructive">*</span></Label>
              <Input id="sector-name" placeholder="Ex: Recursos Humanos" {...sectorForm.register('name')} />
              {sectorForm.formState.errors.name && (
                <p className="text-xs text-destructive">{sectorForm.formState.errors.name.message}</p>
              )}
            </div>
            <SheetFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setSectorSheetOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={createSectorMutation.isPending}>
                {createSectorMutation.isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2" />}
                Criar setor
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Delete sector confirmation */}
      <AlertDialog open={!!deleteSectorTarget} onOpenChange={(open) => !open && setDeleteSectorTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir setor?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o setor <strong>{deleteSectorTarget?.name}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteSectorTarget && deleteSectorMutation.mutate(deleteSectorTarget.id)}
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
