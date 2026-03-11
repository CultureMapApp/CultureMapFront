'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { Plus, Search, MessageSquare, Trash2, MoreHorizontal, Copy, ExternalLink, Users, CheckCircle, Clock, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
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
import { Progress } from '@/components/ui/progress'
import { TableSkeleton } from '@/components/ui/skeletons'
import { getQuestionnaires, type Questionnaire } from '@/lib/api'
import { cn } from '@/lib/utils'

// Mock survey data (in real app, this would come from API)
interface Survey {
  id: string
  name: string
  questionnaire: string
  questionnaireName: string
  status: 'active' | 'completed' | 'draft'
  code: string
  responses: number
  targetResponses: number
  startDate: string
  endDate: string | null
  createdAt: string
}

const MOCK_SURVEYS: Survey[] = [
  {
    id: '1',
    name: 'Pesquisa Cultura Q1 2026',
    questionnaire: 'q1',
    questionnaireName: 'Diagnóstico de Cultura Organizacional',
    status: 'active',
    code: 'CULT2026Q1',
    responses: 45,
    targetResponses: 100,
    startDate: '2026-01-15',
    endDate: '2026-03-31',
    createdAt: '2026-01-10T10:00:00Z',
  },
  {
    id: '2',
    name: 'Pesquisa de Clima 2025',
    questionnaire: 'q2',
    questionnaireName: 'Avaliação de Clima',
    status: 'completed',
    code: 'CLIMA2025',
    responses: 87,
    targetResponses: 80,
    startDate: '2025-10-01',
    endDate: '2025-11-30',
    createdAt: '2025-09-25T14:30:00Z',
  },
  {
    id: '3',
    name: 'Pesquisa Setorial TI',
    questionnaire: 'q1',
    questionnaireName: 'Diagnóstico de Cultura Organizacional',
    status: 'draft',
    code: 'SETORITI',
    responses: 0,
    targetResponses: 30,
    startDate: '2026-04-01',
    endDate: null,
    createdAt: '2026-03-01T09:00:00Z',
  },
]

export default function SurveysListPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [newSurveyOpen, setNewSurveyOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Survey | null>(null)
  const [surveyName, setSurveyName] = useState('')
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState('')
  const [targetResponses, setTargetResponses] = useState('50')

  const { data: questionnairesData } = useQuery({
    queryKey: ['questionnaires-for-survey'],
    queryFn: () => getQuestionnaires({ limit: '100' }),
  })

  const questionnaires = questionnairesData?.results ?? []

  // In real app, this would be from API
  const surveys = MOCK_SURVEYS

  const filteredSurveys = surveys.filter(s => {
    const matchesSearch = search === '' || 
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filterStatus === 'all' || s.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const copyLink = (code: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/public/surveys/${code}`)
    toast.success('Link copiado para a área de transferência!')
  }

  const getStatusBadge = (status: Survey['status']) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1"><Clock className="w-3 h-3" />Ativa</Badge>
      case 'completed':
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 gap-1"><CheckCircle className="w-3 h-3" />Concluída</Badge>
      case 'draft':
        return <Badge variant="outline" className="gap-1"><XCircle className="w-3 h-3" />Rascunho</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pesquisas</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{surveys.length} pesquisa{surveys.length !== 1 ? 's' : ''} cadastrada{surveys.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setNewSurveyOpen(true)} className="gap-2 shrink-0">
          <Plus className="w-4 h-4" />Nova Pesquisa
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-500/10">
                <Clock className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{surveys.filter(s => s.status === 'active').length}</p>
                <p className="text-xs text-muted-foreground">Pesquisas ativas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{surveys.reduce((sum, s) => sum + s.responses, 0)}</p>
                <p className="text-xs text-muted-foreground">Total de respostas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10">
                <CheckCircle className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{surveys.filter(s => s.status === 'completed').length}</p>
                <p className="text-xs text-muted-foreground">Concluídas</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar pesquisas..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Ativas</SelectItem>
            <SelectItem value="completed">Concluídas</SelectItem>
            <SelectItem value="draft">Rascunhos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Surveys List */}
      {filteredSurveys.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
          <MessageSquare className="w-10 h-10 opacity-20" />
          <p className="text-sm font-medium">Nenhuma pesquisa encontrada</p>
          <Button size="sm" onClick={() => setNewSurveyOpen(true)} className="gap-2">
            <Plus className="w-3.5 h-3.5" />Criar pesquisa
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredSurveys.map((survey) => {
            const progress = survey.targetResponses > 0 
              ? Math.min((survey.responses / survey.targetResponses) * 100, 100) 
              : 0
            return (
              <Card key={survey.id} className="group">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold truncate">{survey.name}</h3>
                        {getStatusBadge(survey.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        {survey.questionnaireName} · Código: <code className="bg-muted px-1 py-0.5 rounded text-[10px]">{survey.code}</code>
                      </p>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Progresso</span>
                          <span className="font-medium">{survey.responses} / {survey.targetResponses} respostas</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {survey.status === 'active' && (
                        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => copyLink(survey.code)}>
                          <Copy className="w-3.5 h-3.5" />
                          Copiar link
                        </Button>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {survey.status === 'active' && (
                            <>
                              <DropdownMenuItem onClick={() => copyLink(survey.code)} className="gap-2">
                                <Copy className="w-3.5 h-3.5" />Copiar link
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/public/surveys/${survey.code}`} target="_blank" className="flex items-center gap-2">
                                  <ExternalLink className="w-3.5 h-3.5" />Abrir pesquisa
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          <DropdownMenuItem 
                            onClick={() => setDeleteTarget(survey)} 
                            className="gap-2 text-destructive focus:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5" />Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* New Survey Dialog */}
      <Dialog open={newSurveyOpen} onOpenChange={setNewSurveyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Pesquisa</DialogTitle>
            <DialogDescription>Crie uma nova pesquisa para coletar respostas dos colaboradores.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome da Pesquisa <span className="text-destructive">*</span></Label>
              <Input 
                placeholder="Ex: Pesquisa de Cultura Q1 2026" 
                value={surveyName}
                onChange={(e) => setSurveyName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Questionário <span className="text-destructive">*</span></Label>
              <Select value={selectedQuestionnaire} onValueChange={setSelectedQuestionnaire}>
                <SelectTrigger><SelectValue placeholder="Selecione um questionário" /></SelectTrigger>
                <SelectContent>
                  {questionnaires.map((q) => (
                    <SelectItem key={q.id} value={q.id}>{q.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Meta de Respostas</Label>
              <Input 
                type="number"
                placeholder="50" 
                value={targetResponses}
                onChange={(e) => setTargetResponses(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setNewSurveyOpen(false)}>Cancelar</Button>
            <Button disabled={!surveyName.trim() || !selectedQuestionnaire}>
              Criar Pesquisa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir pesquisa?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a pesquisa "{deleteTarget?.name}"? Todas as respostas serão perdidas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90 text-white">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
