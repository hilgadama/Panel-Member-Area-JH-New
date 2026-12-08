import { Info } from 'lucide-react'
import { useId } from 'react'

/** Ikon info kecil; penjelasan muncul saat kursor di atasnya, difokus keyboard, atau diketuk. */
export function InfoTip({ term, children }: { term: string; children: string }) {
  const id = useId()
  return (
    <span className="group/tip relative inline-flex">
      <button type="button" aria-label={`Apa itu ${term}?`} aria-describedby={id} className="grid size-5 cursor-help place-items-center rounded-pill border-0 bg-transparent p-0 text-ink-muted transition-colors hover:text-ink focus-visible:text-ink motion-reduce:transition-none">
        <Info size={14} aria-hidden="true" />
      </button>
      <span id={id} role="tooltip" className="pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 w-60 -translate-x-1/2 translate-y-1 rounded-sm bg-ink px-3 py-2 text-caption font-medium leading-snug text-surface opacity-0 shadow-overlay transition-all duration-150 group-focus-within/tip:visible group-focus-within/tip:translate-y-0 group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:translate-y-0 group-hover/tip:opacity-100 motion-reduce:transition-none">{children}</span>
    </span>
  )
}
