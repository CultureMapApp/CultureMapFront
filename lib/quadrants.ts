import type { Quadrant } from '@/lib/api'

export const QUADRANT_META: Record<
  Quadrant,
  {
    label: string
    icon: string
    description: string
    color: string
    bgColor: string
    textColor: string
    borderColor: string
    chartColor: string
  }
> = {
  Zeus: {
    label: 'Zeus',
    icon: '⚡',
    description:
      'Cultura de Poder. Tomada de decisão centralizada, liderança forte e respostas rápidas. Baixa formalização, alta dependência hierárquica.',
    color: '#F59E0B',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-300',
    chartColor: '#F59E0B',
  },
  Apolo: {
    label: 'Apolo',
    icon: '🏛️',
    description:
      'Cultura de Papéis. Alta formalização e estrutura, processos e procedimentos claros. Burocrática e estável.',
    color: '#3B82F6',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-300',
    chartColor: '#3B82F6',
  },
  Atena: {
    label: 'Atena',
    icon: '🦉',
    description:
      'Cultura de Tarefa. Foco em inovação e agilidade. Colaborativa, orientada a resultados, estrutura matricial.',
    color: '#10B981',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-300',
    chartColor: '#10B981',
  },
  Dionísio: {
    label: 'Dionísio',
    icon: '🎭',
    description:
      'Cultura de Pessoa. Indivíduos acima da organização. Alta autonomia, hierarquia mínima.',
    color: '#F43F5E',
    bgColor: 'bg-rose-50',
    textColor: 'text-rose-700',
    borderColor: 'border-rose-300',
    chartColor: '#F43F5E',
  },
}

export function getQuadrantMeta(quadrant: Quadrant | null | undefined) {
  if (!quadrant) return null
  return QUADRANT_META[quadrant] ?? null
}
