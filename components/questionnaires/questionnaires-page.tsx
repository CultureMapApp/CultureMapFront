'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { Search, Eye, ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { TableSkeleton } from '@/components/ui/skeletons'
import {
  getQuestionnaires, toggleQuestionnaireActive, getOrganizations, syncFixedQuestionnaire,
} from '@/lib/api'

export default function QuestionnairesPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [syncOrgId, setSyncOrgId] = useState<string>('')
  const PAGE_SIZE = 20

  const { data, isLoading } = useQuery({
    queryKey: ['questionnaires-list', search, page],
    queryFn: () => getQuestionnaires({ search, limit: String(PAGE_SIZE), offset: String((page - 1) * PAGE_SIZE) }),
  })

  const { data: orgsData } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => getOrganizations(),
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

  const items = data?.results ?? []
  const totalPages = Math.ceil((data?.count ?? 0) / PAGE_SIZE)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Questionários</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Apenas o questionário fixo IACCO (36 itens) é suportado. Para cada organização, sincronize-o antes de distribuir.
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row md:items-end gap-3">
          <div className="flex-1 space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Sincronizar questionário fixo</p>
            <Select value={syncOrgId} onValueChange={setSyncOrgId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma organização" />
              </SelectTrigger>
              <SelectContent>
                {(orgsData?.results ?? []).map((o) => (
                  <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            disabled={!syncOrgId || syncFixedMutation.isPending}
            onClick={() => syncOrgId && syncFixedMutation.mutate(syncOrgId)}
          >
            {syncFixedMutation.isPending ? 'Sincronizando...' : 'Sincronizar IACCO'}
          </Button>
        </CardContent>
      </Card>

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
              <p className="text-sm font-medium">Nenhum questionário sincronizado ainda</p>
              <p className="text-xs">Selecione uma organização acima e clique em "Sincronizar IACCO".</p>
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
                        <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                          <Link href={`/questionnaires/${q.id}`}><Eye className="w-4 h-4" /></Link>
                        </Button>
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
    </div>
  )
}
