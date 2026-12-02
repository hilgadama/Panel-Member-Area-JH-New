import { cn } from './cn'

type Tab = { id: string; label: string; count?: number }

export function UnderlineTabs({ tabs, value, onChange, label }: { tabs: Tab[]; value: string; onChange: (id: string) => void; label?: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={t.id === value} aria-label={t.count !== undefined ? `${t.label} ${t.count}` : undefined} onClick={() => onChange(t.id)}
          className={cn('-mb-px h-10 cursor-pointer whitespace-nowrap border-b-2 px-3 font-semibold', t.id === value ? 'border-brand-500 text-ink' : 'border-transparent text-ink-muted hover:text-ink')}>
          {t.label}{t.count !== undefined && <span className="ml-1.5 font-medium text-ink-muted">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function SegmentedTabs({ tabs, value, onChange, label }: { tabs: Tab[]; value: string; onChange: (id: string) => void; label?: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-0.5 rounded-sm bg-hover p-0.5">
      {tabs.map((t) => (
        <button key={t.id} type="button" aria-pressed={t.id === value} aria-label={t.count !== undefined ? `${t.label} ${t.count}` : undefined} onClick={() => onChange(t.id)}
          className={cn('inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-xs px-2.5 font-medium', t.id === value ? 'bg-surface font-semibold text-ink shadow-item' : 'text-ink-muted hover:text-ink')}>
          {t.label}{t.count !== undefined && <span className="font-medium text-ink-muted">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}
