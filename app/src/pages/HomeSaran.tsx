import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconButton } from '../components/ui/IconButton'
import type { Saran } from '../lib/saranLayanan'

const LINK = 'after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand-500'

/** Rekomendasi yang digeser ke samping: layanan yang cocok dan tutorial, urut dari yang paling cocok. */
export function SaranSlider({ items, intro }: { items: Saran[]; intro?: string }) {
  const track = useRef<HTMLUListElement>(null)
  const [range, setRange] = useState<[number, number]>([1, Math.min(3, items.length)])
  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' })
  /** Kartu mana saja yang sedang terlihat, dihitung dari posisi geser. */
  const measure = () => {
    const el = track.current
    const first = el?.firstElementChild as HTMLElement | null
    if (!el || !first) return
    const step = first.offsetWidth + 12
    const from = Math.round(el.scrollLeft / step) + 1
    const to = Math.min(items.length, from + Math.max(1, Math.floor((el.clientWidth + 12) / step)) - 1)
    setRange((r) => (r[0] === from && r[1] === to ? r : [from, to]))
  }
  useEffect(() => { measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure) }, [items.length])
  if (items.length === 0) return null
  const [from, to] = range
  return (
    <section aria-labelledby="saran-h" className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="saran-h" className="text-title font-semibold">Cocok untuk kamu</h2>
          {intro && <p className="text-ink-muted">{intro}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span aria-live="polite" className="mr-1 text-caption tabular-nums text-ink-muted">{from === to ? `${from}` : `${from}–${to}`} dari {items.length}</span>
          <IconButton label="Sebelumnya" icon={ChevronLeft} variant="secondary" size="sm" disabled={from <= 1} onClick={() => go(-1)} />
          <IconButton label="Berikutnya" icon={ChevronRight} variant="secondary" size="sm" disabled={to >= items.length} onClick={() => go(1)} />
        </div>
      </div>
      <ul ref={track} aria-label="Rekomendasi" onScroll={measure} className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((r) => (
          <li key={r.id} className="w-72 shrink-0 snap-start">
            <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-strong motion-reduce:transition-none">
              <img src={r.image} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <span className="text-caption-strong font-bold text-brand-700">{r.label}</span>
                <h3 className="font-semibold">
                  {r.external
                    ? <a href={r.to} target="_blank" rel="noopener noreferrer" className={LINK}>{r.title}<span className="sr-only"> (buka di tab baru)</span></a>
                    : <Link to={r.to} className={LINK}>{r.title}</Link>}
                </h3>
                <p className="flex-1 text-ink-secondary">{r.body}</p>
                <span aria-hidden="true" className="inline-flex items-center gap-1 font-bold text-brand-700">{r.cta}{r.external ? <ArrowUpRight size={14} /> : <ChevronRight size={14} />}</span>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
