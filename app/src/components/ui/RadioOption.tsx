import type { ReactNode } from 'react'
import { cn } from './cn'

export function RadioOption({ checked, onSelect, title, hint, right }: { checked: boolean; onSelect: () => void; title: string; hint?: string; right?: ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={checked} onClick={onSelect}
      className={cn('flex w-full cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-left text-ink transition-colors motion-reduce:transition-none', checked ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-line-2 bg-surface hover:border-line-strong')}>
      <span className={cn('grid size-4.5 shrink-0 place-items-center rounded-pill border-2 bg-surface', checked ? 'border-brand-500' : 'border-line-strong')}>{checked && <span className="size-2 rounded-pill bg-brand-500" />}</span>
      <span className="min-w-0 flex-1"><b className="block font-semibold">{title}</b>{hint && <span className="text-caption text-ink-muted">{hint}</span>}</span>
      {right}
    </button>
  )
}
