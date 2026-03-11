'use client';

import Sidebar from '@/components/layout/sidebar';
import Header from '@/components/layout/header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field';
import { useState } from 'react';

export default function SettingsRoute() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8 max-w-6xl">
            <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie as configurações do CultureMap
          </p>
        </div>

        <Card className="p-6 space-y-6">
          <div className="border-b border-border pb-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Informações da Organização</h2>
            <FieldGroup>
              <Field>
                <FieldLabel>Nome da Organização</FieldLabel>
                <Input placeholder="Ex: Minha Empresa" />
              </Field>
            </FieldGroup>
          </div>

          <div className="border-b border-border pb-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Notificações</h2>
            <FieldGroup>
              <Field>
                <label className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-sm text-foreground">Notificar sobre novas respostas de pesquisa</span>
                </label>
              </Field>
              <Field>
                <label className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-sm text-foreground">Notificar sobre diagnósticos completos</span>
                </label>
              </Field>
            </FieldGroup>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Integração</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Configure integrações com outras ferramentas e plataformas
            </p>
            <Button variant="outline">Configurar Integrações</Button>
          </div>
        </Card>

            <div className="flex justify-end gap-3">
              <Button variant="outline">Cancelar</Button>
              <Button onClick={handleSave} disabled={isLoading}>
                {isLoading ? 'Salvando...' : 'Salvar Alterações'}
              </Button>
            </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
