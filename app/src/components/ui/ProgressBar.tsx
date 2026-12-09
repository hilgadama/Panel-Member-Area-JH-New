import { cn } from './cn'

/** `delay` (ms) menunda animasi tumbuh, untuk bar yang muncul berurutan dalam satu daftar. */
export function ProgressBar({ value, tone = 'brand', label, delay }: { value: number; tone?: 'brand' | 'warn' | 'crit' | 'ok'; label: string; delay?: number }) {
  const color = { brand: 'bg-brand-500', warn: 'bg-warning', crit: 'bg-critical', ok: 'bg-success' }[tone]
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-pill bg-hover">
      <div className={cn('bar-grow h-full rounded-pill', color)} style={{ width: `${Math.min(100, Math.max(0, value))}%`, animationDelay: delay ? `${delay}ms` : undefined }} />
    </div>
  )
}
