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

export function ManagersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: managers, isLoading } = useQuery({
    queryKey: ['managers'],
    queryFn: () => api.managers.list(),
  });

  const filtered = managers?.filter(manager =>
    manager.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    manager.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestores</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie os gestores e suas permissões
          </p>
        </div>
        <Button asChild>
          <Link href="/managers/new">Novo Gestor</Link>
        </Button>
      </div>

      <Card className="p-6">
        <Input
          placeholder="Procurar por nome ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-6"
        />

        {filtered.length === 0 ? (
          <Empty 
            title={searchTerm ? "Nenhum gestor encontrado" : "Nenhum gestor cadastrado"}
            description={searchTerm ? "Tente outro termo de busca" : "Convide seu primeiro gestor para começar"}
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
                    Email
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-foreground">
                    Função
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-sm text-foreground">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(manager => (
                  <tr 
                    key={manager.id}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <Link 
                        href={`/managers/${manager.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {manager.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {manager.email}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span className="inline-block px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-medium">
                        {manager.role || 'Membro'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                      >
                        <Link href={`/managers/${manager.id}`}>
                          Editar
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
