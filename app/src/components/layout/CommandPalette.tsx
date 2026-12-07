import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { Dialog } from '../ui/Dialog'
import { cn } from '../ui/cn'
import { allNavTargets } from './nav'

type Result = { id: string; label: string; hint: string; to: string }

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const api = useApi()
  const navigate = useNavigate()
  const { data: services } = useAsync(() => api.listServices(), [api])
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  useEffect(() => { if (open) { setQ(''); setActive(0) } }, [open])

  const results = useMemo<Result[]>(() => {
    const all: Result[] = [
      ...allNavTargets.map((n) => ({ id: `n-${n.id}`, label: n.label, hint: n.hint, to: n.to })),
      ...(services ?? []).map((s) => ({ id: `s-${s.id}`, label: s.name, hint: s.meta, to: s.href })),
    ]
    const t = q.trim().toLowerCase()
    return (t ? all.filter((r) => r.label.toLowerCase().includes(t) || r.hint.toLowerCase().includes(t)) : all).slice(0, 8)
  }, [q, services])

  const go = (r?: Result) => { if (!r) return; onClose(); navigate(r.to) }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); go(results[active]) }
  }
  return (
    <Dialog open={open} title="Cari" onClose={onClose}>
      <div className="flex flex-col gap-2 pb-2">
        <div className="flex h-11 items-center gap-2 rounded-sm border border-line-strong px-3 focus-within:border-brand-500">
          <Search size={16} aria-hidden="true" className="text-ink-muted" />
          <input role="combobox" aria-label="Cari layanan, domain, atau menu" aria-expanded="true" aria-controls="hasil-cari" aria-activedescendant={results[active] ? `opt-${results[active].id}` : undefined}
            value={q} onChange={(e) => { setQ(e.target.value); setActive(0) }} onKeyDown={onKey} placeholder="Ketik nama menu atau layanan…"
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted max-md:text-input-mobile" />
        </div>
        <ul id="hasil-cari" role="listbox" aria-label="Hasil pencarian" className="m-0 flex max-h-72 list-none flex-col gap-0.5 overflow-auto p-0">
          {results.map((r, i) => (
            <li key={r.id} id={`opt-${r.id}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => go(r)}
              className={cn('flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-sm px-3', i === active && 'bg-hover')}>
              <span className="truncate font-semibold">{r.label}</span><span className="truncate text-caption text-ink-muted">{r.hint}</span>
            </li>
          ))}
          {results.length === 0 && <li className="px-3 py-6 text-center text-ink-muted">Tidak ada yang cocok. Coba kata lain, misalnya "domain" atau "tagihan".</li>}
        </ul>
      </div>
    </Dialog>
  )
}
