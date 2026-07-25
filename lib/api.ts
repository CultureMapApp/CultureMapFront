import axios from 'axios'
import {
  getAccessToken, getRefreshToken, setAccessToken, clearSession,
} from '@/lib/auth-storage'

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Injeta o token do gestor autenticado em toda requisição.
api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

function redirectToLogin() {
  if (typeof window === 'undefined') return
  const path = window.location.pathname
  if (!path.startsWith('/login') && !path.startsWith('/public')) {
    window.location.href = '/login'
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status = error.response?.status

    // Sessão expirada: tenta um refresh e refaz a requisição uma única vez.
    if (status === 401 && original && !original._retry && getRefreshToken()) {
      original._retry = true
      try {
        const refresh = getRefreshToken()
        const { data } = await axios.post(`${api.defaults.baseURL}/auth/refresh/`, { refresh })
        setAccessToken(data.access)
        original.headers = original.headers ?? {}
        original.headers.Authorization = `Bearer ${data.access}`
        return api(original)
      } catch {
        clearSession()
        redirectToLogin()
      }
    } else if (status === 401) {
      clearSession()
      redirectToLogin()
    }

    const message =
      error.response?.data?.detail ??
      error.response?.data?.message ??
      error.message ??
      'Ocorreu um erro inesperado'
    return Promise.reject(new Error(message))
  }
)

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type Quadrant = 'Zeus' | 'Apolo' | 'Atena' | 'Dionísio'

export interface Organization {
  id: string
  name: string
  sectors_count: number
  questionnaires_count: number
  latest_quadrant: Quadrant | null
  created_at: string
}

export interface Sector {
  id: string
  name: string
  organization: string
  organization_name?: string
  answers_count: number
  sector_quadrant: Quadrant | null
  created_at: string
}

export interface Manager {
  id: string
  name: string
  email: string
  organization: string | null
  organization_name?: string | null
  is_superadmin?: boolean
  created_at: string
}

export interface Questionnaire {
  id: string
  title: string
  organization: string
  organization_name?: string
  is_active: boolean
  questions_count: number
  created_at: string
}

export interface Dimension {
  id: string
  name: string
  weight: number
  questions_count: number
}

export interface Question {
  id: string
  text: string
  questionnaire: string
  dimension: string
  dimension_name?: string
  dimension_color?: string
  answer_count: number
  order: number
}

export interface Answer {
  id: string
  question: string
  sector: string
  value: number
  created_at: string
}

export interface Recommendation {
  id: string
  diagnosis: string
  text: string
  created_at: string
}

export interface SyncFixedQuestionnaireResponse {
  questionnaire: Questionnaire
  created_questions: number
  updated_questions: number
  removed_questions: number
}

export interface CulturalDiagnosis {
  id: string
  name?: string
  organization?: string
  organization_name?: string
  centralization: number
  formalization: number
  innovation: number
  quadrant: Quadrant
  recommendations: Recommendation[]
  ai_report?: string | null
  ai_report_generated_at?: string | null
  created_at: string
}

export interface SectorDiagnosis {
  id: string
  sector: string
  sector_name?: string
  organization_name?: string
  centralization: number
  formalization: number
  quadrant: Quadrant
  created_at: string
}

// ─── API calls ────────────────────────────────────────────────────────────────

// Organizations
export const getOrganizations = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<Organization>>('/organizations/', { params }).then((r) => r.data)

export const getOrganization = (id: string) =>
  api.get<Organization>(`/organizations/${id}/`).then((r) => r.data)

export const createOrganization = (data: { name: string }) =>
  api.post<Organization>('/organizations/', data).then((r) => r.data)

export const updateOrganization = (id: string, data: { name: string }) =>
  api.patch<Organization>(`/organizations/${id}/`, data).then((r) => r.data)

export const deleteOrganization = (id: string) =>
  api.delete(`/organizations/${id}/`).then((r) => r.data)

// Sectors
export const getSectors = (params?: Record<string, string>) =>
  api
    .get<PaginatedResponse<Sector> | Sector[]>('/sectors/', { params })
    .then((r) => {
      if (Array.isArray(r.data)) {
        return {
          count: r.data.length,
          next: null,
          previous: null,
          results: r.data,
        } as PaginatedResponse<Sector>
      }
      return r.data
    })

export const getSector = (id: string) =>
  api.get<Sector>(`/sectors/${id}/`).then((r) => r.data)

export const createSector = (data: { name: string; organization: string }) =>
  api.post<Sector>('/sectors/', data).then((r) => r.data)

export const updateSector = (id: string, data: { name: string }) =>
  api.patch<Sector>(`/sectors/${id}/`, data).then((r) => r.data)

export const deleteSector = (id: string) =>
  api.delete(`/sectors/${id}/`).then((r) => r.data)

export const getSectorAnswers = (id: string) =>
  api.get<PaginatedResponse<Answer>>(`/sectors/${id}/answers/`).then((r) => r.data)

// Auth (Gestor / JWT)
export interface LoginResponse {
  access: string
  refresh: string
  manager: Manager
}

export const loginRequest = (email: string, password: string) =>
  api.post<LoginResponse>('/auth/login/', { email, password }).then((r) => r.data)

export interface RegisterPayload {
  organization_name: string
  name: string
  email: string
  password: string
}

export const registerRequest = (data: RegisterPayload) =>
  api.post<LoginResponse>('/auth/register/', data).then((r) => r.data)

export const getMe = () => api.get<Manager>('/auth/me/').then((r) => r.data)

// Managers
export const getManagers = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<Manager>>('/managers/', { params }).then((r) => r.data)

// organization é definida no backend pela organização do gestor logado.
export const createManager = (data: { name: string; email: string; password: string; organization?: string }) =>
  api.post<Manager>('/managers/', data).then((r) => r.data)

export const updateManager = (id: string, data: Partial<Manager>) =>
  api.patch<Manager>(`/managers/${id}/`, data).then((r) => r.data)

export const deleteManager = (id: string) =>
  api.delete(`/managers/${id}/`).then((r) => r.data)

// Questionnaires
export const getQuestionnaires = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<Questionnaire>>('/questionnaires/', { params }).then((r) => r.data)

export const getQuestionnaire = (id: string) =>
  api.get<Questionnaire>(`/questionnaires/${id}/`).then((r) => r.data)

export const createQuestionnaire = (data: { title: string; organization: string }) =>
  api.post<Questionnaire>('/questionnaires/', data).then((r) => r.data)

export const updateQuestionnaire = (id: string, data: Partial<Questionnaire>) =>
  api.patch<Questionnaire>(`/questionnaires/${id}/`, data).then((r) => r.data)

export const deleteQuestionnaire = (id: string) =>
  api.delete(`/questionnaires/${id}/`).then((r) => r.data)

export const toggleQuestionnaireActive = (id: string) =>
  api.post<Questionnaire>(`/questionnaires/${id}/toggle_active/`).then((r) => r.data)

export const syncFixedQuestionnaire = (organization: string) =>
  api.post<SyncFixedQuestionnaireResponse>('/questionnaires/sync_fixed/', { organization }).then((r) => r.data)

export const getQuestionnaireQuestions = (id: string) =>
  api
    .get<PaginatedResponse<Question> | Question[]>(`/questionnaires/${id}/questions/`)
    .then((r) => {
      if (Array.isArray(r.data)) {
        return {
          count: r.data.length,
          next: null,
          previous: null,
          results: r.data,
        } as PaginatedResponse<Question>
      }
      return r.data
    })

// Dimensions
export const getDimensions = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<Dimension>>('/dimensions/', { params }).then((r) => r.data)

export const createDimension = (data: { name: string; weight: number }) =>
  api.post<Dimension>('/dimensions/', data).then((r) => r.data)

export const updateDimension = (id: string, data: Partial<Dimension>) =>
  api.patch<Dimension>(`/dimensions/${id}/`, data).then((r) => r.data)

export const deleteDimension = (id: string) =>
  api.delete(`/dimensions/${id}/`).then((r) => r.data)

// Questions
export const getQuestions = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<Question>>('/questions/', { params }).then((r) => r.data)

export const createQuestion = (data: { text: string; questionnaire: string; dimension: string }) =>
  api.post<Question>('/questions/', data).then((r) => r.data)

export const updateQuestion = (id: string, data: Partial<Question>) =>
  api.patch<Question>(`/questions/${id}/`, data).then((r) => r.data)

export const deleteQuestion = (id: string) =>
  api.delete(`/questions/${id}/`).then((r) => r.data)

// Answers
export const getAnswers = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<Answer>>('/answers/', { params }).then((r) => r.data)

export const createAnswer = (data: { question: string; sector: string; value: number }) =>
  api.post<Answer>('/answers/', data).then((r) => r.data)

// Cultural Diagnoses
export const getCulturalDiagnoses = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<CulturalDiagnosis>>('/cultural-diagnoses/', { params }).then((r) => r.data)

export const getCulturalDiagnosis = (id: string) =>
  api.get<CulturalDiagnosis>(`/cultural-diagnoses/${id}/`).then((r) => r.data)

export const createCulturalDiagnosis = (data: { name?: string; organization?: string }) =>
  api.post<CulturalDiagnosis>('/cultural-diagnoses/', data).then((r) => r.data)

export const calculateCulturalDiagnosis = (organizationId: string) =>
  api
    .post<CulturalDiagnosis>('/cultural-diagnoses/calculate/', { organization: organizationId })
    .then((r) => r.data)

export const deleteCulturalDiagnosis = (id: string) =>
  api.delete(`/cultural-diagnoses/${id}/`).then((r) => r.data)

// Relatório de IA (Gemini / ReportGenerator, Apêndice B do TCC)
export const generateDiagnosisReport = (id: string) =>
  api
    .post<{ ai_report: string; ai_report_generated_at: string }>(
      `/cultural-diagnoses/${id}/generate_report/`,
    )
    .then((r) => r.data)

// Sector Diagnoses
export const getSectorDiagnoses = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<SectorDiagnosis>>('/sector-diagnoses/', { params }).then((r) => r.data)

export const createSectorDiagnosis = (data: { sector: string }) =>
  api.post<SectorDiagnosis>('/sector-diagnoses/', data).then((r) => r.data)

// Recommendations
export const getRecommendations = (params?: Record<string, string>) =>
  api.get<PaginatedResponse<Recommendation>>('/recommendations/', { params }).then((r) => r.data)

export const createRecommendation = (data: { diagnosis: string; text: string }) =>
  api.post<Recommendation>('/recommendations/', data).then((r) => r.data)

export const deleteRecommendation = (id: string) =>
  api.delete(`/recommendations/${id}/`).then((r) => r.data)
