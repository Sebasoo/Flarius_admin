import type { ReactNode } from 'react'
import { Sparkles, TrendingDown, TrendingUp } from 'lucide-react'

type TagVariant = 'success' | 'danger' | 'ai'

interface TagBadgeProps {
  variant: TagVariant
  children: ReactNode
}

const variantStyles: Record<TagVariant, string> = {
  success: 'bg-success-bg text-success',
  danger: 'bg-danger-bg text-danger',
  ai: 'bg-ai-bg text-ai-text',
}

export function TagBadge({ variant, children }: TagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-normal leading-4 ${variantStyles[variant]}`}
    >
      {variant === 'success' && <TrendingUp className="size-3.5" strokeWidth={2} />}
      {variant === 'danger' && <TrendingDown className="size-3.5" strokeWidth={2} />}
      {variant === 'ai' && <Sparkles className="size-3.5" strokeWidth={2} />}
      {children}
    </span>
  )
}
