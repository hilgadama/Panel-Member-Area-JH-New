import { cn } from './cn'

type Tab = { id: string; label: string; count?: number }

/** Tab teks: pilihan aktif berlatar gelap penuh, yang lain polos. Hitungan ditulis kecil di samping nama. */
export function UnderlineTabs({ tabs, value, onChange, label }: { tabs: Tab[]; value: string; onChange: (id: string) => void; label?: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1.5 overflow-x-auto py-0.5">
      {tabs.map((t) => {
        const on = t.id === value
        return (
          <button key={t.id} type="button" role="tab" aria-selected={on} aria-label={t.count !== undefined ? `${t.label} ${t.count}` : undefined} onClick={() => onChange(t.id)}
            className={cn('inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-pill px-4 font-semibold transition-colors duration-150 motion-reduce:transition-none', on ? 'bg-card-dark text-on-card-dark shadow-raised' : 'text-ink-muted hover:bg-hover hover:text-ink')}>
            {t.label}
            {t.count !== undefined && <span className={cn('text-caption-strong font-bold tabular-nums', on ? 'text-on-card-dark/70' : 'text-ink-muted')}>{t.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

/** Pilihan tersegmen: wadah cekung, pilihan aktif terangkat seperti tombol, hitungan dalam lencana kecil. */
export function SegmentedTabs({ tabs, value, onChange, label }: { tabs: Tab[]; value: string; onChange: (id: string) => void; label?: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-pill border border-line bg-surface-subtle p-1">
      {tabs.map((t) => {
        const on = t.id === value
        return (
          <button key={t.id} type="button" aria-pressed={on} aria-label={t.count !== undefined ? `${t.label} ${t.count}` : undefined} onClick={() => onChange(t.id)}
            className={cn('inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pill px-3 font-semibold transition-all duration-150 motion-reduce:transition-none',
              on ? 'bg-surface text-ink shadow-raised ring-1 ring-line' : 'text-ink-muted hover:bg-surface/70 hover:text-ink')}>
            {t.label}
            {t.count !== undefined && (
              <span className={cn('grid h-5 min-w-5 place-items-center rounded-pill px-1.5 text-caption-strong font-bold tabular-nums transition-colors', on ? 'bg-brand-500 text-on-brand' : 'bg-hover text-ink-secondary')}>{t.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
