'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

// Exibe "Voltar às Configurações" apenas quando a página foi aberta a partir
// dos atalhos da área de Configurações (query param ?from=settings). O AppLayout
// é remontado a cada navegação, então o efeito reavalia o parâmetro em cada troca.
export default function BackToSettings() {
  const [fromSettings, setFromSettings] = useState(false)

  useEffect(() => {
    setFromSettings(new URLSearchParams(window.location.search).get('from') === 'settings')
  }, [])

  if (!fromSettings) return null

  return (
    <Link
      href="/settings"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
    >
      <ArrowLeft className="w-4 h-4" />
      Voltar às Configurações
    </Link>
  )
}
