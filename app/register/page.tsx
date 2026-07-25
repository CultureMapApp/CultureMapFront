'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/components/auth-provider'

const schema = z.object({
  organization_name: z.string().min(2, 'Informe o nome da empresa.'),
  name: z.string().min(2, 'Informe seu nome.'),
  email: z.string().email('Informe um e-mail válido.'),
  password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres.'),
})
type FormValues = z.infer<typeof schema>

export default function RegisterPage() {
  const router = useRouter()
  const { register: registerAccount, isAuthenticated, hydrated } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { organization_name: '', name: '', email: '', password: '' },
  })

  useEffect(() => {
    if (hydrated && isAuthenticated) router.replace('/')
  }, [hydrated, isAuthenticated, router])

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true)
    try {
      await registerAccount(values)
      toast.success('Empresa cadastrada! Bem-vindo(a).')
      router.replace('/')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Falha ao cadastrar.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-primary/5 p-4">
      <div className="w-full max-w-sm space-y-6 py-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary">
            <Compass className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Cadastre sua empresa</h1>
            <p className="text-muted-foreground text-sm">Crie sua conta de gestor no CultureMap</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reg-org">Empresa</Label>
                <Input id="reg-org" placeholder="Ex: Minha Empresa Ltda" {...form.register('organization_name')} />
                {form.formState.errors.organization_name && (
                  <p className="text-xs text-destructive">{form.formState.errors.organization_name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-name">Seu nome</Label>
                <Input id="reg-name" placeholder="Ex: Maria Silva" autoComplete="name" {...form.register('name')} />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">E-mail</Label>
                <Input id="reg-email" type="email" placeholder="voce@empresa.com" autoComplete="email" {...form.register('email')} />
                {form.formState.errors.email && (
                  <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Senha</Label>
                <Input id="reg-password" type="password" placeholder="Mínimo 8 caracteres" autoComplete="new-password" {...form.register('password')} />
                {form.formState.errors.password && (
                  <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full gap-2" disabled={submitting}>
                {submitting && <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />}
                Criar conta
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Já tem conta?{' '}
              <Link href="/login" className="text-primary font-medium hover:underline">
                Entrar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
