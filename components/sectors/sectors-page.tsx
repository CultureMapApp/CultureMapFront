'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TableSkeleton } from '@/components/ui/skeletons'
import {
  createSector,
  getOrganizations,
  getSectors,
} from '@/lib/api'

const sectorSchema = z.object({
  name: z.string().min(2, 'Informe um nome com pelo menos 2 caracteres.'),
  organization: z.string().min(1, 'Selecione uma organizacao.'),
})

type SectorForm = z.infer<typeof sectorSchema>

export function SectorsPage() {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')

  const form = useForm<SectorForm>({
    resolver: zodResolver(sectorSchema),
    defaultValues: { name: '', organization: '' },
  })

  const { data: sectorsData, isLoading } = useQuery({
    queryKey: ['sectors'],
    queryFn: () => getSectors({ limit: '200' }),
  })

  const { data: orgsData } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => getOrganizations({ limit: '200' }),
  })

  const createMutation = useMutation({
    mutationFn: (values: SectorForm) => createSector(values),
    onSuccess: () => {
      toast.success('Setor criado com sucesso.')
      queryClient.invalidateQueries({ queryKey: ['sectors'] })
      form.reset({ name: '', organization: '' })
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const sectors = sectorsData?.results ?? []
  const filtered = sectors.filter((sector) =>
    sector.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (isLoading) return <TableSkeleton />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Setores</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Cadastre setores que serao usados nas respostas do questionario.
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-base font-semibold mb-4">Criar setor</h2>
        <form onSubmit={form.handleSubmit((values) => createMutation.mutate(values))} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-2">
            <Label htmlFor="sector-name">Nome do setor</Label>
            <Input id="sector-name" placeholder="Ex: Recursos Humanos" {...form.register('name')} />
            {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="sector-org">Organizacao</Label>
            <select
              id="sector-org"
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={form.watch('organization')}
              onChange={(e) => form.setValue('organization', e.target.value)}
            >
              <option value="">Selecione...</option>
              {(orgsData?.results ?? []).map((org) => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </select>
            {form.formState.errors.organization && <p className="text-xs text-destructive">{form.formState.errors.organization.message}</p>}
          </div>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Salvando...' : 'Criar setor'}
          </Button>
        </form>
      </Card>

      <Card className="p-6">
        <Input
          placeholder="Procurar setores..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-6"
        />

        {filtered.length === 0 ? (
          <Empty
            title={searchTerm ? 'Nenhum setor encontrado' : 'Nenhum setor cadastrado'}
            description={searchTerm ? 'Tente outro termo de busca.' : 'Crie seu primeiro setor para comecar.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">Nome</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">Organizacao</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sector) => (
                  <tr key={sector.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 font-medium">{sector.name}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{sector.organization_name ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
