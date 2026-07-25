'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'

// Protege as áreas administrativas: redireciona para /login se não houver
// sessão. Usado dentro do AppLayout (o survey público não passa por aqui).
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, hydrated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login')
    }
  }, [hydrated, isAuthenticated, router])

  // Enquanto não hidratou (ou já sabendo que não está autenticado), não
  // renderiza o conteúdo protegido — evita flicker e chamadas 401 à API.
  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <span className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return <>{children}</>
}
