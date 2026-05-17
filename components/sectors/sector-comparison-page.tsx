'use client'

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  getOrganizations,
  getSectors,
  getSectorDiagnoses,
  type Quadrant,
  type Sector,
  type SectorDiagnosis,
} from '@/lib/api'
import { QUADRANT_META } from '@/lib/quadrants'

const SECTOR_COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16',
]

interface SectorRow {
  sector: Sector
  diagnosis: SectorDiagnosis | null
  color: string
}

export default function SectorComparisonPage() {
  const [organizationId, setOrganizationId] = useState<string>('')

  const { data: orgsData } = useQuery({
    queryKey: ['organizations-for-compare'],
    queryFn: () => getOrganizations({ limit: '100' }),
  })

  const organizations = orgsData?.results ?? []

  const { data: sectorsData, isLoading: loadingSectors } = useQuery({
    queryKey: ['sectors-for-compare', organizationId],
    queryFn: () => getSectors({ organization: organizationId, limit: '100' }),
    enabled: !!organizationId,
  })

  const { data: diagnosesData, isLoading: loadingDiagnoses } = useQuery({
    queryKey: ['sector-diagnoses-for-compare', organizationId],
    queryFn: () => getSectorDiagnoses({ limit: '500' }),
    enabled: !!organizationId,
  })

  const rows: SectorRow[] = useMemo(() => {
    const sectors = sectorsData?.results ?? []
    const diagnoses = diagnosesData?.results ?? []

    const latestBySector = new Map<string, SectorDiagnosis>()
    for (const d of diagnoses) {
      const existing = latestBySector.get(d.sector)
      if (!existing || new Date(d.created_at) > new Date(existing.created_at)) {
        latestBySector.set(d.sector, d)
      }
    }

    return sectors.map((sector, idx) => ({
      sector,
      diagnosis: latestBySector.get(sector.id) ?? null,
      color: SECTOR_COLORS[idx % SECTOR_COLORS.length],
    }))
  }, [sectorsData, diagnosesData])

  const rowsWithDiagnosis = rows.filter((r) => r.diagnosis !== null)

  const radarData = useMemo(() => {
    const dimensions = [
      { key: 'centralization', label: 'Centralização' },
      { key: 'formalization', label: 'Formalização' },
    ] as const

    return dimensions.map(({ key, label }) => {
      const point: Record<string, string | number> = { dimension: label }
      for (const row of rowsWithDiagnosis) {
        point[row.sector.name] = Number(row.diagnosis![key])
      }
      return point
    })
  }, [rowsWithDiagnosis])

  const barData = useMemo(
    () =>
      rowsWithDiagnosis.map((row) => ({
        sector: row.sector.name,
        Centralização: Number(row.diagnosis!.centralization),
        Formalização: Number(row.diagnosis!.formalization),
      })),
    [rowsWithDiagnosis],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Comparar Setores</h1>
        <p className="text-muted-foreground">
          Visualize lado a lado o diagnóstico cultural de cada setor da organização (RF10).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organização</CardTitle>
          <CardDescription>Selecione a organização para comparar os setores.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={organizationId} onValueChange={setOrganizationId}>
            <SelectTrigger className="w-full md:w-96">
              <SelectValue placeholder="Selecione uma organização" />
            </SelectTrigger>
            <SelectContent>
              {organizations.map((org) => (
                <SelectItem key={org.id} value={org.id}>
                  {org.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {!organizationId ? null : loadingSectors || loadingDiagnoses ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      ) : rowsWithDiagnosis.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Nenhum setor desta organização possui diagnóstico calculado ainda.
            Gere um diagnóstico em <strong>Diagnósticos → Calcular</strong> para popular esta tela.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Radar comparativo</CardTitle>
                <CardDescription>Centralização × Formalização por setor</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={360}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="dimension" />
                    <PolarRadiusAxis angle={90} domain={[0, 5]} />
                    {rowsWithDiagnosis.map((row) => (
                      <Radar
                        key={row.sector.id}
                        name={row.sector.name}
                        dataKey={row.sector.name}
                        stroke={row.color}
                        fill={row.color}
                        fillOpacity={0.15}
                      />
                    ))}
                    <Legend />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Barras lado a lado</CardTitle>
                <CardDescription>Score médio por dimensão (escala 1–5)</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={360}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="sector" angle={-25} height={70} textAnchor="end" interval={0} />
                    <YAxis domain={[0, 5]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Centralização" fill="#3B82F6" />
                    <Bar dataKey="Formalização" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Detalhamento por setor</CardTitle>
              <CardDescription>
                Diagnóstico mais recente de cada setor com classificação no modelo de Handy.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Setor</TableHead>
                    <TableHead>Centralização</TableHead>
                    <TableHead>Formalização</TableHead>
                    <TableHead>Quadrante</TableHead>
                    <TableHead>Tipo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => {
                    const d = row.diagnosis
                    const meta = d ? QUADRANT_META[d.quadrant as Quadrant] : null
                    return (
                      <TableRow key={row.sector.id}>
                        <TableCell className="font-medium">{row.sector.name}</TableCell>
                        <TableCell>{d ? Number(d.centralization).toFixed(2) : '—'}</TableCell>
                        <TableCell>{d ? Number(d.formalization).toFixed(2) : '—'}</TableCell>
                        <TableCell>
                          {d ? (
                            <Badge variant="outline">{d.quadrant}</Badge>
                          ) : (
                            <span className="text-muted-foreground">sem diagnóstico</span>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {meta?.label ?? '—'}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
