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
import { useAuth } from '@/components/auth-provider'

const managerSchema = z.object({
  name: z.string().min(2, 'Informe um nome valido.'),
  email: z.string().email('Informe um e-mail valido.'),
  password: z.string().min(8, 'Informe uma senha com pelo menos 8 caracteres.'),
})

type ManagerForm = z.infer<typeof managerSchema>

export function ManagersPage() {
  const queryClient = useQueryClient()
  const { manager } = useAuth()
  const isSuper = !!manager?.is_superadmin
  const [searchTerm, setSearchTerm] = useState('')
  const [orgId, setOrgId] = useState('')

  const form = useForm<ManagerForm>({
    resolver: zodResolver(managerSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const { data: managersData, isLoading } = useQuery({
    queryKey: ['managers'],
    queryFn: () => getManagers({ limit: '200' }),
  })

  // Super admin escolhe em qual empresa criar o gestor.
  const { data: orgsData } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => getOrganizations({ limit: '200' }),
    enabled: isSuper,
  })

  const createMutation = useMutation({
    // Gestor comum: organização definida no backend (a sua). Super admin: escolhe.
    mutationFn: (values: ManagerForm) =>
      createManager(isSuper ? { ...values, organization: orgId } : values),
    onSuccess: () => {
      toast.success('Gestor criado com sucesso.')
      queryClient.invalidateQueries({ queryKey: ['managers'] })
      form.reset({ name: '', email: '', password: '' })
      setOrgId('')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  const onSubmit = form.handleSubmit((values) => {
    if (isSuper && !orgId) {
      toast.error('Selecione a organização do gestor.')
      return
    }
    createMutation.mutate(values)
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
        <h2 className="text-base font-semibold mb-1">Criar gestor</h2>
        <p className="text-xs text-muted-foreground mb-4">
          {isSuper
            ? 'Como super admin, escolha a empresa do novo gestor.'
            : 'O novo gestor terá acesso aos dados da sua organização.'}
        </p>
        <form onSubmit={onSubmit} className={`grid grid-cols-1 gap-4 items-end ${isSuper ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
          <div className="space-y-2">
            <Label htmlFor="manager-name">Nome</Label>
            <Input id="manager-name" placeholder="Ex: Maria Silva" {...form.register('name')} />
            {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="manager-email">Email</Label>
            <Input id="manager-email" placeholder="maria@empresa.com" {...form.register('email')} />
            {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
          </div>
          {isSuper && (
            <div className="space-y-2">
              <Label htmlFor="manager-org">Empresa</Label>
              <select
                id="manager-org"
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {(orgsData?.results ?? []).map((org) => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="manager-pass">Senha inicial</Label>
            <Input id="manager-pass" type="password" placeholder="Minimo 8 caracteres" {...form.register('password')} />
            {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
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
