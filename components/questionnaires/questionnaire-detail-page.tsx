'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeft, Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  getQuestionnaire, getQuestionnaireQuestions, toggleQuestionnaireActive,
  getDimensions, createQuestion, deleteQuestion, type Question,
} from '@/lib/api'

const FIXED_QUESTIONNAIRE_TITLE = 'Questionario Cultural'

const questionSchema = z.object({
  text: z.string().min(5, 'Texto da questão obrigatório'),
  dimension: z.string().min(1, 'Selecione uma dimensão'),
})
type QuestionForm = z.infer<typeof questionSchema>

export default function QuestionnaireDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const qc = useQueryClient()
  const [addQuestionOpen, setAddQuestionOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null)

  const { data: questionnaire, isLoading } = useQuery({
    queryKey: ['questionnaire', id],
    queryFn: () => getQuestionnaire(id),
  })

  const { data: questionsData, isLoading: questionsLoading } = useQuery({
    queryKey: ['questionnaire-questions', id],
    queryFn: () => getQuestionnaireQuestions(id),
  })

  const { data: dimensionsData } = useQuery({
    queryKey: ['dimensions'],
    queryFn: () => getDimensions(),
  })

  const toggleMutation = useMutation({
    mutationFn: () => toggleQuestionnaireActive(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['questionnaire', id] }); toast.success('Status atualizado!') },
    onError: (e: Error) => toast.error(e.message),
  })

  const form = useForm<QuestionForm>({ resolver: zodResolver(questionSchema), defaultValues: { text: '', dimension: '' } })

  const createMutation = useMutation({
    mutationFn: (data: QuestionForm) => createQuestion({ text: data.text, questionnaire: id, dimension: data.dimension }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['questionnaire-questions', id] })
      qc.invalidateQueries({ queryKey: ['questionnaire', id] })
      toast.success('Questão adicionada!')
      setAddQuestionOpen(false)
      form.reset()
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteQuestion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['questionnaire-questions', id] })
      qc.invalidateQueries({ queryKey: ['questionnaire', id] })
      toast.success('Questão excluída.')
      setDeleteTarget(null)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-40 w-full" /></div>
  }
  if (!questionnaire) return <div className="text-muted-foreground">Questionário não encontrado.</div>

  const questions = questionsData?.results ?? []
  const rawOrganization = (questionnaire as any).organization
  const organizationDisplay = questionnaire.organization_name ??
    (typeof rawOrganization === 'string' ? rawOrganization : rawOrganization?.name ?? '—')
  const isFixedQuestionnaire = questionnaire.title === FIXED_QUESTIONNAIRE_TITLE

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className="w-4 h-4" /></Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{questionnaire.title}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Detalhes do questionário</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Metadata */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Título</p>
                <p className="font-medium">{questionnaire.title}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Organização</p>
                <p className="font-medium">{organizationDisplay}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Questões</p>
                <p className="font-medium">{questionnaire.questions_count}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Criado em</p>
                <p className="font-medium">{format(new Date(questionnaire.created_at), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Status</span>
                  <Badge variant={questionnaire.is_active ? 'default' : 'secondary'}>
                    {questionnaire.is_active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                <Switch checked={questionnaire.is_active} onCheckedChange={() => toggleMutation.mutate()} />
              </div>
            </CardContent>
          </Card>
          <Button variant="outline" size="sm" className="w-full gap-2" asChild>
            <a href={`/public/surveys/${id}`} target="_blank" rel="noopener noreferrer">
              Abrir formulário público
            </a>
          </Button>
        </div>

        {/* Right: Questions */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Questões</h2>
            {!isFixedQuestionnaire && (
              <Button size="sm" className="gap-2" onClick={() => { form.reset(); setAddQuestionOpen(true) }}>
                <Plus className="w-3.5 h-3.5" />Adicionar Questão
              </Button>
            )}
          </div>
          {questionsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : questions.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
              <p className="text-sm">Nenhuma questão adicionada</p>
              {!isFixedQuestionnaire && (
                <Button size="sm" onClick={() => setAddQuestionOpen(true)} className="gap-2">
                  <Plus className="w-3.5 h-3.5" />Primeira questão
                </Button>
              )}
            </Card>
          ) : (
            <div className="space-y-2">
              {questions.map((q, i) => (
                <Card key={q.id} className="group hover:shadow-sm transition-shadow">
                  <CardContent className="p-4 flex items-start justify-between gap-3">
                    <div className="flex gap-3 flex-1 min-w-0">
                      <span className="text-sm font-bold text-muted-foreground/60 shrink-0 mt-0.5">{i + 1}.</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground leading-relaxed">{q.text}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {q.dimension_name && (
                            <Badge variant="outline" className="text-xs">{q.dimension_name}</Badge>
                          )}
                          <span className="text-xs text-muted-foreground">{q.answer_count} respostas</span>
                        </div>
                      </div>
                    </div>
                    {!isFixedQuestionnaire && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={() => setDeleteTarget(q)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {isFixedQuestionnaire && (
            <p className="text-xs text-muted-foreground">
              Este questionario e fixo e so pode ser alterado via acao "Sincronizar Questionario Fixo".
            </p>
          )}
        </div>
      </div>

      {/* Add Question Dialog */}
      <Dialog open={!isFixedQuestionnaire && addQuestionOpen} onOpenChange={setAddQuestionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Questão</DialogTitle>
            <DialogDescription>Adicione uma nova questão ao questionário.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit((v) => createMutation.mutate(v))} className="space-y-4">
            <div className="space-y-2">
              <Label>Texto da questão <span className="text-destructive">*</span></Label>
              <Textarea placeholder="Ex: Como você avalia a centralização das decisões na organização?" rows={4} {...form.register('text')} />
              {form.formState.errors.text && <p className="text-xs text-destructive">{form.formState.errors.text.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Dimensão <span className="text-destructive">*</span></Label>
              <Select onValueChange={(v) => form.setValue('dimension', v)} value={form.watch('dimension')}>
                <SelectTrigger><SelectValue placeholder="Selecione uma dimensão" /></SelectTrigger>
                <SelectContent>
                  {(dimensionsData?.results ?? []).map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.dimension && <p className="text-xs text-destructive">{form.formState.errors.dimension.message}</p>}
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setAddQuestionOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2" />}
                Adicionar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir questão?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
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
