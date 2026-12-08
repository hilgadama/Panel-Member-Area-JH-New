import { cn } from './cn'

export function ProgressBar({ value, tone = 'brand', label }: { value: number; tone?: 'brand' | 'warn' | 'crit' | 'ok'; label: string }) {
  const color = { brand: 'bg-brand-500', warn: 'bg-warning', crit: 'bg-critical', ok: 'bg-success' }[tone]
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-pill bg-hover">
      <div className={cn('bar-grow h-full rounded-pill', color)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}
