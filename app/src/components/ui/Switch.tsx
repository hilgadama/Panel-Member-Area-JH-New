import { cn } from './cn'

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn('relative h-5 w-9 shrink-0 cursor-pointer rounded-pill border-0 p-0 transition-colors motion-reduce:transition-none', checked ? 'bg-brand-500' : 'bg-line-2')}>
      <span aria-hidden="true" className={cn('absolute left-0.5 top-0.5 size-4 rounded-pill bg-surface shadow-item transition-transform motion-reduce:transition-none', checked && 'translate-x-4')} />
    </button>
  )
}
