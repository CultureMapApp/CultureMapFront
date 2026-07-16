'use client'

import { useQuery } from '@tanstack/react-query'
import { Layers, Lock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { TableSkeleton } from '@/components/ui/skeletons'
import { getDimensions, type Dimension } from '@/lib/api'

// As dimensões culturais são fixas: Centralização e Formalização.
// Elas formam os eixos do diagnóstico (quadrantes) e não são editáveis.
const CORE_DIMENSIONS = ['centralizacao', 'formalizacao']

// Remove acentos (marcas diacríticas combinantes U+0300–U+036F) e normaliza.
const DIACRITICS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, 'g')
const normalize = (value: string) =>
  value.normalize('NFD').replace(DIACRITICS, '').trim().toLowerCase()

export default function DimensionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dimensions'],
    queryFn: () => getDimensions(),
  })

  const items = (data?.results ?? []).filter((dim: Dimension) =>
    CORE_DIMENSIONS.includes(normalize(dim.name))
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dimensões</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          As duas dimensões culturais que compõem os eixos do diagnóstico. São fixas e não editáveis.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6"><TableSkeleton rows={2} cols={2} /></div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
              <Layers className="w-10 h-10 opacity-20" />
              <p className="text-sm">Nenhuma dimensão encontrada</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {['Dimensão', 'Questões', ''].map((h, i) => (
                    <th key={i} className={`text-left text-xs text-muted-foreground font-medium px-4 py-3 ${i === 2 ? 'text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((dim) => (
                  <tr key={dim.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-4 py-3 font-medium">{dim.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{dim.questions_count}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Lock className="w-3 h-3" />Fixa
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
