// Armazenamento da sessão do gestor (tokens JWT + dados) no localStorage.
// Módulo puro (sem imports do app) para evitar ciclos: usado tanto pelo
// interceptor do axios (lib/api.ts) quanto pelo AuthProvider.
import type { Manager } from '@/lib/api'

const ACCESS_KEY = 'cm_access'
const REFRESH_KEY = 'cm_refresh'
const MANAGER_KEY = 'cm_manager'

const isBrowser = () => typeof window !== 'undefined'

export function getAccessToken(): string | null {
  return isBrowser() ? window.localStorage.getItem(ACCESS_KEY) : null
}

export function getRefreshToken(): string | null {
  return isBrowser() ? window.localStorage.getItem(REFRESH_KEY) : null
}

export function getStoredManager(): Manager | null {
  if (!isBrowser()) return null
  const raw = window.localStorage.getItem(MANAGER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Manager
  } catch {
    return null
  }
}

export function setSession(access: string, refresh: string, manager: Manager): void {
  if (!isBrowser()) return
  window.localStorage.setItem(ACCESS_KEY, access)
  window.localStorage.setItem(REFRESH_KEY, refresh)
  window.localStorage.setItem(MANAGER_KEY, JSON.stringify(manager))
}

export function setAccessToken(access: string): void {
  if (!isBrowser()) return
  window.localStorage.setItem(ACCESS_KEY, access)
}

export function clearSession(): void {
  if (!isBrowser()) return
  window.localStorage.removeItem(ACCESS_KEY)
  window.localStorage.removeItem(REFRESH_KEY)
  window.localStorage.removeItem(MANAGER_KEY)
}
