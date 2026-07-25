'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { loginRequest, type Manager } from '@/lib/api'
import { getStoredManager, setSession, clearSession } from '@/lib/auth-storage'

interface AuthContextValue {
  manager: Manager | null
  isAuthenticated: boolean
  // hydrated = já leu o localStorage no cliente (evita flicker/SSR mismatch).
  hydrated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [manager, setManager] = useState<Manager | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setManager(getStoredManager())
    setHydrated(true)
  }, [])

  const login = async (email: string, password: string) => {
    const data = await loginRequest(email, password)
    setSession(data.access, data.refresh, data.manager)
    setManager(data.manager)
  }

  const logout = () => {
    clearSession()
    setManager(null)
    if (typeof window !== 'undefined') window.location.href = '/login'
  }

  return (
    <AuthContext.Provider
      value={{ manager, isAuthenticated: !!manager, hydrated, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
