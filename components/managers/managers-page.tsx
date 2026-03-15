'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TableSkeleton } from '@/components/ui/skeletons'
import {
  createManager,
  getManagers,
  getOrganizations,
} from '@/lib/api'

const managerSchema = z.object({
  name: z.string().min(2, 'Informe um nome valido.'),
  email: z.string().email('Informe um e-mail valido.'),
  organization: z.string().min(1, 'Selecione uma organizacao.'),
  password_hash: z.string().min(6, 'Informe uma senha com pelo menos 6 caracteres.'),
})

type ManagerForm = z.infer<typeof managerSchema>

export function ManagersPage() {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')

  const form = useForm<ManagerForm>({
    resolver: zodResolver(managerSchema),
    defaultValues: { name: '', email: '', organization: '', password_hash: '' },
  })

  const { data: managersData, isLoading } = useQuery({
    queryKey: ['managers'],
    queryFn: () => getManagers({ limit: '200' }),
  })

  const { data: orgsData } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => getOrganizations({ limit: '200' }),
  })

  const createMutation = useMutation({
    mutationFn: (values: ManagerForm) => createManager(values),
    onSuccess: () => {
      toast.success('Gestor criado com sucesso.')
      queryClient.invalidateQueries({ queryKey: ['managers'] })
      form.reset({ name: '', email: '', organization: '', password_hash: '' })
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const managers = managersData?.results ?? []
  const filtered = managers.filter((manager) =>
    manager.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    manager.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (isLoading) return <TableSkeleton />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Gestores</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Cadastre gestores que poderao acompanhar os resultados.
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-base font-semibold mb-4">Criar gestor</h2>
        <form onSubmit={form.handleSubmit((values) => createMutation.mutate(values))} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="manager-name">Nome</Label>
            <Input id="manager-name" placeholder="Ex: Maria Silva" {...form.register('name')} />
            {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="manager-email">Email</Label>
            <Input id="manager-email" placeholder="maria@empresa.com" {...form.register('email')} />
            {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="manager-org">Organizacao</Label>
            <select
              id="manager-org"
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
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="manager-pass">Senha inicial</Label>
            <Input id="manager-pass" type="password" placeholder="Minimo 6 caracteres" {...form.register('password_hash')} />
            {form.formState.errors.password_hash && <p className="text-xs text-destructive">{form.formState.errors.password_hash.message}</p>}
          </div>
          <div>
            <Button type="submit" disabled={createMutation.isPending} className="w-full">
              {createMutation.isPending ? 'Salvando...' : 'Criar gestor'}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-6">
        <Input
          placeholder="Procurar por nome ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-6"
        />

        {filtered.length === 0 ? (
          <Empty
            title={searchTerm ? 'Nenhum gestor encontrado' : 'Nenhum gestor cadastrado'}
            description={searchTerm ? 'Tente outro termo de busca.' : 'Cadastre seu primeiro gestor para comecar.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">Nome</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">Organizacao</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((manager) => (
                  <tr key={manager.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 font-medium">{manager.name}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{manager.email}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{manager.organization_name ?? '-'}</td>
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
