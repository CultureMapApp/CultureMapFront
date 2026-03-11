'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Empty } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { TableSkeleton } from '@/components/ui/skeletons';
import { useState } from 'react';
import Link from 'next/link';

export function SectorsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: sectors, isLoading } = useQuery({
    queryKey: ['sectors'],
    queryFn: () => api.sectors.list(),
  });

  const filtered = sectors?.filter(sector =>
    sector.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Setores</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie os setores de sua organização
          </p>
        </div>
        <Button asChild>
          <Link href="/sectors/new">Novo Setor</Link>
        </Button>
      </div>

      <Card className="p-6">
        <Input
          placeholder="Procurar setores..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-6"
        />

        {filtered.length === 0 ? (
          <Empty 
            title={searchTerm ? "Nenhum setor encontrado" : "Nenhum setor cadastrado"}
            description={searchTerm ? "Tente outro termo de busca" : "Crie seu primeiro setor para começar"}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">
                    Nome
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">
                    Descrição
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-sm text-foreground">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(sector => (
                  <tr 
                    key={sector.id}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <Link 
                        href={`/sectors/${sector.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {sector.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {sector.description || '-'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                      >
                        <Link href={`/sectors/${sector.id}`}>
                          Ver detalhes
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
