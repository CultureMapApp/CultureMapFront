'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import Link from 'next/link'
import { Search, MessageSquare, Copy, ExternalLink, Users, Clock, ListChecks, Building2, Lock } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TableSkeleton } from '@/components/ui/skeletons'
import { getQuestionnaires, getSectors, type Questionnaire, type Sector } from '@/lib/api'

// O sistema tem um único questionário: o Questionário Cultural fixo (instrumento
// validado do TCC, 45 itens de escala). Cada organização possui a sua instância
// ativa. Esta página lista essas pesquisas culturais reais — não há mocks nem
// criação/edição, pois o instrumento é fixo e imutável.
const FIXED_TITLE_NORMALIZED = 'questionario cultural'

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

export default function SurveysListPage() {
  const [search, setSearch] = useState('')

  const { data: questionnairesData, isLoading } = useQuery({
    queryKey: ['questionnaires-active'],
    queryFn: () => getQuestionnaires({ limit: '200' }),
  })

  const { data: sectorsData } = useQuery({
    queryKey: ['sectors-all-for-surveys'],
    queryFn: () => getSectors({ limit: '500' }),
  })

  const questionnaires = (questionnairesData?.results ?? []).filter(
    (q: Questionnaire) => q.is_active && normalize(q.title) === FIXED_TITLE_NORMALIZED,
  )

  // Total de respostas por organização = soma das respostas de seus setores.
  const answersByOrg = new Map<string, number>()
  for (const sector of (sectorsData?.results ?? []) as Sector[]) {
    answersByOrg.set(sector.organization, (answersByOrg.get(sector.organization) ?? 0) + (sector.answers_count ?? 0))
  }

  const surveys = questionnaires.map((q) => {
    const totalAnswers = answersByOrg.get(q.organization) ?? 0
    // nº de respondentes ≈ total de respostas / nº de questões do instrumento
    const respondents = q.questions_count > 0 ? Math.round(totalAnswers / q.questions_count) : 0
    return { questionnaire: q, totalAnswers, respondents }
  })

  const filtered = surveys.filter(({ questionnaire: q }) => {
    if (search === '') return true
    const term = search.toLowerCase()
    return (q.organization_name ?? '').toLowerCase().includes(term) || q.title.toLowerCase().includes(term)
  })

  const totalAnswers = surveys.reduce((sum, s) => sum + s.totalAnswers, 0)

  const copyLink = (id: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/public/surveys/${id}`)
    toast.success('Link público copiado para a área de transferência!')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pesquisas Ativas</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          O Questionário Cultural é único e fixo (instrumento validado, 45 itens). Cada organização tem a sua pesquisa ativa.
        </p>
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
                <p className="text-2xl font-bold">{surveys.length}</p>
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
                <p className="text-2xl font-bold">{totalAnswers}</p>
                <p className="text-xs text-muted-foreground">Respostas coletadas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10">
                <Building2 className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{surveys.length}</p>
                <p className="text-xs text-muted-foreground">Organizações com pesquisa</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por organização..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Surveys List */}
      {isLoading ? (
        <Card><CardContent className="p-6"><TableSkeleton rows={3} cols={3} /></CardContent></Card>
      ) : filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
          <MessageSquare className="w-10 h-10 opacity-20" />
          <p className="text-sm font-medium">Nenhuma pesquisa ativa encontrada</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(({ questionnaire: q, totalAnswers, respondents }) => (
            <Card key={q.id} className="group">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold truncate">{q.organization_name ?? 'Organização'}</h3>
                      <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1">
                        <Clock className="w-3 h-3" />Ativa
                      </Badge>
                      <Badge variant="outline" className="gap-1 text-xs">
                        <Lock className="w-3 h-3" />Fixo
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      {q.title} · Anônimo
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <ListChecks className="w-3.5 h-3.5" />{q.questions_count} questões
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />{respondents} respondente{respondents !== 1 ? 's' : ''}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />{totalAnswers} respostas
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => copyLink(q.id)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />Copiar link
                    </button>
                    <Link
                      href={`/public/surveys/${q.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />Abrir
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
