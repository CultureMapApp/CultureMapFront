import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Quadrant } from '@/lib/api'
import { getQuadrantMeta } from '@/lib/quadrants'

interface QuadrantBadgeProps {
  quadrant: Quadrant | null | undefined
  size?: 'sm' | 'default'
  className?: string
}

export function QuadrantBadge({ quadrant, size = 'default', className }: QuadrantBadgeProps) {
  const meta = getQuadrantMeta(quadrant)

  if (!meta) {
    return (
      <Badge variant="secondary" className={cn('font-normal text-muted-foreground', className)}>
        Sem diagnóstico
      </Badge>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium border',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-0.5 text-xs',
        meta.bgColor,
        meta.textColor,
        meta.borderColor,
        className
      )}
    >
      <span className={size === 'sm' ? 'text-[10px]' : 'text-xs'}>{meta.icon}</span>
      {meta.label}
    </span>
  )
}
