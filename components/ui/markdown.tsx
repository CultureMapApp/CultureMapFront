'use client'

import { Fragment, type ReactNode } from 'react'

// Renderizador de Markdown mínimo e seguro (sem dangerouslySetInnerHTML).
// Cobre o formato produzido pelo relatório da IA: títulos (#/##/###), negrito
// (**), listas (- / * / 1.) e parágrafos.

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  // Divide por **negrito** preservando os delimitadores.
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return <strong key={`${keyPrefix}-b-${i}`}>{part.slice(2, -2)}</strong>
    }
    return <Fragment key={`${keyPrefix}-t-${i}`}>{part}</Fragment>
  })
}

export function Markdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let list: string[] = []

  const flushList = (key: string) => {
    if (list.length === 0) return
    const items = list
    list = []
    blocks.push(
      <ul key={key} className="list-disc pl-5 space-y-1 my-2">
        {items.map((item, i) => (
          <li key={i}>{renderInline(item, `${key}-${i}`)}</li>
        ))}
      </ul>,
    )
  }

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd()
    const key = `l-${idx}`
    if (!line.trim()) {
      flushList(`ul-${idx}`)
      return
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      flushList(`ul-${idx}`)
      const level = heading[1].length
      const cls =
        level <= 1
          ? 'text-lg font-bold mt-4 mb-1'
          : level === 2
            ? 'text-base font-semibold mt-4 mb-1'
            : 'text-sm font-semibold mt-3 mb-1'
      blocks.push(
        <p key={key} className={cls}>
          {renderInline(heading[2], key)}
        </p>,
      )
      return
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/)
    if (bullet) {
      list.push(bullet[1])
      return
    }
    flushList(`ul-${idx}`)
    blocks.push(
      <p key={key} className="text-sm leading-relaxed my-1.5">
        {renderInline(line, key)}
      </p>,
    )
  })
  flushList('ul-end')

  return <div className="text-foreground">{blocks}</div>
}

export default Markdown
