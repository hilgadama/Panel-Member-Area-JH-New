import type { ReactNode } from 'react'
import { cn } from './cn'

export type Tone = 'ok' | 'warn' | 'crit' | 'info' | 'brand' | 'neutral'
const tones: Record<Tone, string> = {
  ok: 'bg-success-subtle text-success',
  warn: 'bg-warning-subtle text-warning',
  crit: 'bg-critical-subtle text-critical',
  info: 'bg-info-subtle text-info',
  brand: 'bg-brand-50 text-brand-700',
  neutral: 'bg-hover text-ink-secondary',
}
export function Badge({ tone = 'neutral', dot, children, className }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex h-5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill px-2 text-caption-strong font-bold', tones[tone], className)}>
      {dot && <i aria-hidden="true" className="size-1.5 rounded-pill bg-current" />}
      {children}
    </span>
  )
}
