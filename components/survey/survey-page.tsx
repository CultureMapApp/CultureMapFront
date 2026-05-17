'use client'

import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'
import { Compass, ChevronLeft, ChevronRight, CheckCircle2, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  getQuestionnaire, getQuestionnaireQuestions, getSectors,
  createAnswer, createRespondentSession,
  type Sector, type Question,
  type CargoChoice, type TempoServicoChoice, type SexoChoice, type IdadeChoice,
} from '@/lib/api'

const CARGO_OPTIONS: { value: CargoChoice; label: string }[] = [
  { value: 'operacional', label: 'Operacional' },
  { value: 'tecnico_medio', label: 'Técnico (nível médio)' },
  { value: 'tecnico_superior', label: 'Técnico (nível superior)' },
  { value: 'gestao', label: 'Gestão' },
  { value: 'terceirizado', label: 'Terceirizado' },
]
const TEMPO_OPTIONS: { value: TempoServicoChoice; label: string }[] = [
  { value: 'menos_1', label: 'Menos de 1 ano' },
  { value: '2_a_5', label: '2 a 5 anos' },
  { value: '6_a_10', label: '6 a 10 anos' },
  { value: '11_a_15', label: '11 a 15 anos' },
  { value: '16_a_20', label: '16 a 20 anos' },
  { value: 'mais_20', label: 'Mais de 20 anos' },
]
const SEXO_OPTIONS: { value: SexoChoice; label: string }[] = [
  { value: 'masculino', label: 'Masculino' },
  { value: 'feminino', label: 'Feminino' },
  { value: 'outro', label: 'Outro / Prefiro não informar' },
]
const IDADE_OPTIONS: { value: IdadeChoice; label: string }[] = [
  { value: '20_a_25', label: '20 a 25 anos' },
  { value: '26_a_30', label: '26 a 30 anos' },
  { value: '31_a_40', label: '31 a 40 anos' },
  { value: '41_a_50', label: '41 a 50 anos' },
  { value: 'acima_51', label: 'Acima de 51 anos' },
]

const SECTOR_OPTIONS = [
  'Diretoria / Gestão',
  'Administrativo',
  'Recursos Humanos',
  'Financeiro',
  'Comercial / Vendas',
  'Marketing',
  'Operações / Produção',
  'Logística',
  'Tecnologia da Informação',
  'Suporte / Atendimento',
  'Jurídico',
  'Compras / Suprimentos',
  'Qualidade',
  'Pesquisa, Desenvolvimento e Inovação',
]

const normalizeSectorName = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()

const LIKERT = [
  { value: 1, label: 'Muito Baixo', color: 'bg-rose-500 hover:bg-rose-600 text-white border-rose-500', ringColor: 'ring-rose-300' },
  { value: 2, label: 'Baixo', color: 'bg-orange-400 hover:bg-orange-500 text-white border-orange-400', ringColor: 'ring-orange-300' },
  { value: 3, label: 'Moderado', color: 'bg-amber-400 hover:bg-amber-500 text-white border-amber-400', ringColor: 'ring-amber-300' },
  { value: 4, label: 'Alto', color: 'bg-blue-500 hover:bg-blue-600 text-white border-blue-500', ringColor: 'ring-blue-300' },
  { value: 5, label: 'Muito Alto', color: 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-500', ringColor: 'ring-emerald-300' },
]

type SurveyStep = 'sector' | 'demographics' | 'questions' | 'success'

type SurveyPageProps = {
  surveyCode?: string
  isPublic?: boolean
}

export function SurveyPage({ surveyCode }: SurveyPageProps = {}) {
  const params = useParams<{ questionnaireId?: string; code?: string }>()
  const questionnaireId = surveyCode ?? params?.questionnaireId ?? params?.code ?? ''
  const [step, setStep] = useState<SurveyStep>('sector')
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [cargo, setCargo] = useState<CargoChoice | ''>('')
  const [tempoServico, setTempoServico] = useState<TempoServicoChoice | ''>('')
  const [sexo, setSexo] = useState<SexoChoice | ''>('')
  const [idade, setIdade] = useState<IdadeChoice | ''>('')
  const [comentarios, setComentarios] = useState('')

  const { data: questionnaire, isLoading: qLoading } = useQuery({
    queryKey: ['survey-questionnaire', questionnaireId],
    queryFn: () => getQuestionnaire(questionnaireId),
    enabled: !!questionnaireId,
  })

  const { data: questionsData, isLoading: questionsLoading } = useQuery({
    queryKey: ['survey-questions', questionnaireId],
    queryFn: () => getQuestionnaireQuestions(questionnaireId),
    enabled: !!questionnaire,
  })

  const organizationRaw = (questionnaire as { organization?: string | { id?: string } } | undefined)?.organization
  const organizationId =
    typeof organizationRaw === 'string'
      ? organizationRaw
      : organizationRaw?.id ?? ''

  const { data: sectorsData, isLoading: sectorsLoading } = useQuery({
    queryKey: ['survey-sectors', organizationId],
    queryFn: () => getSectors({ organization: organizationId, limit: '200' }),
    enabled: !!organizationId,
  })

  const submitMutation = useMutation({
    mutationFn: async () => {
      const questions = questionsData?.results ?? []
      const session = await createRespondentSession({
        sector: selectedSector!.id,
        questionnaire: questionnaireId,
        cargo: cargo || undefined,
        tempo_servico: tempoServico || undefined,
        sexo: sexo || undefined,
        idade: idade || undefined,
        comentarios: comentarios.trim() || undefined,
      })
      await Promise.all(
        questions.map((q: Question) =>
          createAnswer({
            question: q.id,
            sector: selectedSector!.id,
            value: answers[q.id] ?? 3,
            respondent_session: session.id,
          })
        )
      )
    },
    onSuccess: () => setStep('success'),
    onError: (e: Error) => toast.error(e.message),
  })

  const questions = questionsData?.results ?? []
  const sectors = sectorsData?.results ?? []
  const sectorsByName = new Map(sectors.map((sector) => [normalizeSectorName(sector.name), sector]))
  const orderedSectors = SECTOR_OPTIONS
    .map((name) => sectorsByName.get(normalizeSectorName(name)))
    .filter((sector): sector is Sector => !!sector)
  const displayedSectors = orderedSectors.length > 0 ? orderedSectors : sectors

  const totalQuestions = questions.length
  const progress = totalQuestions > 0 ? ((currentQ + 1) / totalQuestions) * 100 : 0

  if (qLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-xl space-y-4">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (!questionnaire) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-2">
          <p className="text-xl font-semibold">Questionário não encontrado</p>
          <p className="text-muted-foreground text-sm">O link pode estar incorreto ou expirado.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary/5 flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary shrink-0">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{questionnaire.title}</p>
            <p className="text-xs text-muted-foreground">Pesquisa Cultural — Anônimo</p>
          </div>
          {step === 'questions' && (
            <Badge variant="outline" className="text-xs shrink-0">
              {currentQ + 1}/{totalQuestions}
            </Badge>
          )}
        </div>
        {step === 'questions' && (
          <Progress value={progress} className="h-0.5 rounded-none" />
        )}
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-xl">

          {/* Step 1: Select Sector */}
          {step === 'sector' && (
            <div className="space-y-6 text-center">
              <div>
                <Building2 className="w-10 h-10 mx-auto text-primary mb-3" />
                <h1 className="text-2xl font-bold">Selecione seu setor</h1>
                <p className="text-muted-foreground text-sm mt-1">Em qual setor você trabalha?</p>
              </div>
              {sectorsLoading ? (
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
                </div>
              ) : displayedSectors.length === 0 ? (
                <Card>
                  <CardContent className="py-10 text-center text-muted-foreground">
                    <p className="text-sm">Nenhum setor disponível.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {displayedSectors.map((sector) => (
                    <button
                      key={sector.id}
                      onClick={() => setSelectedSector(sector)}
                      className={cn(
                        'p-4 rounded-xl border-2 text-left transition-all hover:shadow-md',
                        selectedSector?.id === sector.id
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-border bg-card hover:border-primary/50'
                      )}
                    >
                      <p className="font-semibold text-sm">{sector.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{sector.answers_count} respostas</p>
                    </button>
                  ))}
                </div>
              )}
              <Button
                className="w-full gap-2"
                disabled={!selectedSector}
                onClick={() => setStep('demographics')}
                size="lg"
              >
                Continuar
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Step 2: Demographics */}
          {step === 'demographics' && (
            <div className="space-y-6">
              <div className="text-center">
                <Building2 className="w-10 h-10 mx-auto text-primary mb-3" />
                <h1 className="text-2xl font-bold">Sobre você</h1>
                <p className="text-muted-foreground text-sm mt-1">
                  Estas informações são opcionais e anônimas — usadas apenas para análises agregadas.
                </p>
              </div>

              <Card>
                <CardContent className="p-6 space-y-5">
                  <div className="space-y-2">
                    <Label>Cargo</Label>
                    <Select value={cargo} onValueChange={(v) => setCargo(v as CargoChoice)}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {CARGO_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Tempo de serviço</Label>
                    <Select value={tempoServico} onValueChange={(v) => setTempoServico(v as TempoServicoChoice)}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {TEMPO_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Sexo</Label>
                      <Select value={sexo} onValueChange={(v) => setSexo(v as SexoChoice)}>
                        <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                        <SelectContent>
                          {SEXO_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Idade</Label>
                      <Select value={idade} onValueChange={(v) => setIdade(v as IdadeChoice)}>
                        <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                        <SelectContent>
                          {IDADE_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Comentários adicionais</Label>
                    <Textarea
                      placeholder="Algo que queira compartilhar sobre a cultura da organização? (opcional)"
                      value={comentarios}
                      onChange={(e) => setComentarios(e.target.value)}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => setStep('sector')}
                >
                  <ChevronLeft className="w-4 h-4" />Voltar
                </Button>
                <Button
                  className="flex-1 gap-2"
                  disabled={questionsLoading}
                  onClick={() => setStep('questions')}
                >
                  Continuar<ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Questions */}
          {step === 'questions' && questions.length > 0 && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">
                  Questão {currentQ + 1} de {totalQuestions}
                </p>
                <Progress value={progress} className="h-2 rounded-full mb-4" />
              </div>

              <Card className="shadow-lg">
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    {questions[currentQ]?.dimension_name && (
                      <Badge variant="outline" className="text-xs">{questions[currentQ].dimension_name}</Badge>
                    )}
                    <p className="text-lg font-semibold leading-relaxed text-foreground">
                      {questions[currentQ]?.text}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground font-medium">Selecione sua resposta:</p>
                    <div className="flex gap-2 justify-center flex-wrap sm:flex-nowrap">
                      {LIKERT.map((opt) => {
                        const isSelected = answers[questions[currentQ]?.id] === opt.value
                        return (
                          <button
                            key={opt.value}
                            onClick={() => setAnswers((prev) => ({ ...prev, [questions[currentQ].id]: opt.value }))}
                            className={cn(
                              'flex-1 min-w-[52px] flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                              isSelected
                                ? `${opt.color} ring-2 ${opt.ringColor} ring-offset-1 scale-105`
                                : 'border-border bg-card hover:border-primary/50 hover:bg-accent'
                            )}
                          >
                            <span className={cn('text-xl font-black', isSelected ? 'text-white' : 'text-foreground')}>
                              {opt.value}
                            </span>
                            <span className={cn('text-[9px] font-medium text-center leading-tight', isSelected ? 'text-white/90' : 'text-muted-foreground')}>
                              {opt.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  disabled={currentQ === 0}
                  onClick={() => setCurrentQ(q => q - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />Anterior
                </Button>
                {currentQ < totalQuestions - 1 ? (
                  <Button
                    className="flex-1 gap-2"
                    disabled={!answers[questions[currentQ]?.id]}
                    onClick={() => setCurrentQ(q => q + 1)}
                  >
                    Próxima<ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    className="flex-1 gap-2"
                    disabled={!answers[questions[currentQ]?.id] || submitMutation.isPending}
                    onClick={() => submitMutation.mutate()}
                  >
                    {submitMutation.isPending && <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />}
                    Enviar Respostas
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <div className="text-center space-y-6 py-8">
              <div className="flex items-center justify-center">
                <div className="relative w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                </div>
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold">Obrigado!</h1>
                <p className="text-muted-foreground text-base">
                  Suas respostas foram registradas com sucesso.
                </p>
                <p className="text-sm text-muted-foreground">
                  Sua contribuição é fundamental para o diagnóstico cultural da organização.
                </p>
              </div>
              <Card className="bg-emerald-50 border-emerald-200">
                <CardContent className="py-4 text-center">
                  <p className="text-sm text-emerald-700 font-medium">
                    Pesquisa concluída — setor: <strong>{selectedSector?.name}</strong>
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default SurveyPage
