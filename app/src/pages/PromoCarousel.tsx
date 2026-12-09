import { ArrowRight, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PromoArt } from '../components/art/PromoArt'
import { LinkButton } from '../components/ui/Button'
import { cn } from '../components/ui/cn'
import { IconButton } from '../components/ui/IconButton'
import { PROMOS, remaining, useNow } from '../lib/promo'

const AUTO_MS = 7000
const THEME = { sunrise: 'promo-sunrise', ocean: 'promo-ocean', forest: 'promo-forest' } as const

/** Banner promo yang bergantian (beranda pelanggan yang sudah punya layanan). `cta` secondary bila halaman sudah punya tombol utama lain. sedikit tulisan, gambar vektor di kanan. Berhenti saat kursor atau fokus di atasnya, atau bila pengguna meminta gerak dikurangi. */
export function PromoCarousel({ cta = 'primary' }: { cta?: 'primary' | 'secondary' } = {}) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const now = useNow()
  const n = PROMOS.length
  useEffect(() => {
    if (paused || n < 2 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((x) => (x + 1) % n), AUTO_MS)
    return () => clearInterval(t)
  }, [paused, n])
  const p = PROMOS[i]
  const left = remaining(p.ends, now)
  const go = (d: number) => setI((x) => (x + d + n) % n)
  return (
    <section aria-labelledby="promo-h" aria-roledescription="carousel" data-theme="light"
      className={cn('relative min-w-0 overflow-hidden rounded-xl border border-line text-ink transition-colors duration-500 motion-reduce:transition-none', THEME[p.theme])}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div key={p.id} className="promo-in relative grid min-h-36 md:grid-cols-[3fr_2fr]">
        <div className="relative z-10 flex flex-col gap-2 px-5 pb-12 pt-4">
          <span className="promo-ticket inline-flex h-6 w-fit items-center rounded-pill px-2.5 text-caption-strong font-bold">{p.badge}</span>
          <h2 id="promo-h" className="max-w-md text-title font-bold">{p.title}</h2>
          <p className="sr-only">{p.offerLabel} {p.big}{p.unit}</p>
          <div className="flex flex-wrap items-center gap-3">
            <LinkButton to={p.to} variant={cta} size="sm">{p.cta}<ArrowRight size={16} aria-hidden="true" /></LinkButton>
            <span className="inline-flex items-center gap-1.5 text-caption text-ink-secondary"><Clock size={13} aria-hidden="true" />
              {left.over ? 'Promo sudah berakhir' : <>Sisa <b className="tabular-nums text-ink">{left.days} hari {left.clock}</b></>}
            </span>
          </div>
        </div>
        <div aria-hidden="true" className="relative max-md:hidden">
          <PromoArt kind={p.art} className="absolute bottom-0 right-4 h-[88%] w-auto" />
          <div className="promo-ticket absolute left-0 top-4 -rotate-6 rounded-md px-2.5 py-1.5 text-center shadow-raised">
            <p className="text-caption-strong font-semibold opacity-90">{p.offerLabel}</p>
            <p className="text-heading font-bold leading-none tabular-nums">{p.big}<span className="text-body-medium">{p.unit}</span></p>
          </div>
        </div>
      </div>
      <div className="absolute bottom-2.5 left-4 z-10 flex items-center gap-2">
        <IconButton label="Promo sebelumnya" icon={ChevronLeft} size="sm" className="text-ink hover:bg-ink/10" onClick={() => go(-1)} />
        <div role="group" aria-label="Pilih promo" className="flex items-center gap-1.5">
          {PROMOS.map((x, k) => (
            <button key={x.id} type="button" aria-label={`Promo ${k + 1}: ${x.badge}`} aria-current={k === i ? 'true' : undefined} onClick={() => setI(k)}
              className={cn('h-2 cursor-pointer rounded-pill border-0 p-0 transition-all motion-reduce:transition-none', k === i ? 'promo-ticket w-6' : 'w-2 bg-ink/25 hover:bg-ink/45')} />
          ))}
        </div>
        <IconButton label="Promo berikutnya" icon={ChevronRight} size="sm" className="text-ink hover:bg-ink/10" onClick={() => go(1)} />
      </div>
    </section>
  )
}
