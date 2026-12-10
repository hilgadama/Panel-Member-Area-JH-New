import type { ReactNode } from 'react'
import { cn } from './cn'

const tones = {
  warn: 'grad-warn border-warning-border [&_svg]:text-warning',
  crit: 'grad-crit border-critical-border [&_svg]:text-critical',
  info: 'grad-info border-info-border [&_svg]:text-info',
  ok: 'grad-ok border-success-border [&_svg]:text-success',
  brand: 'grad-brand border-brand-200 [&_svg]:text-brand-500',
} as const

export function Banner({ tone, icon, title, children, actions }: { tone: keyof typeof tones; icon?: ReactNode; title?: string; children?: ReactNode; actions?: ReactNode }) {
  const urgent = tone === 'warn' || tone === 'crit'
  return (
    <div role={urgent ? 'alert' : 'status'} className={cn('flex flex-wrap items-center gap-x-4 gap-y-3 rounded-sm border py-3 pl-4 pr-3', tones[tone])}>
      {icon}
      <div className="min-w-60 flex-1">
        {title && <b className="font-bold">{title}</b>}
        {children && <p className={title ? 'text-ink-secondary' : 'font-semibold'}>{children}</p>}
      </div>
      {actions && <div className="flex gap-2 max-md:w-full max-md:[&>*]:flex-1">{actions}</div>}
    </div>
  )
}
