import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { NeedArt } from '../components/art/NeedArt'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { NEEDS, type Need } from '../lib/rekomendasi'

export const card = (on: boolean) => cn('group/tile relative flex cursor-pointer overflow-hidden rounded-xl border bg-surface text-left transition-all duration-200 motion-reduce:transition-none',
  on ? 'border-brand-500 shadow-raised ring-2 ring-brand-500/20' : 'border-line-2 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-raised motion-reduce:hover:translate-y-0')

/**
 * Awal "Bantu pilihkan" di Beranda: hanya pilihan kebutuhan. Setelah memilih, tombol Lanjut muncul dan membuka halaman
 * halaman Bantu Pilihkan (/pilih-paket/:kebutuhan), tempat pertanyaan lanjutan dan ringkasan dijawab langkah demi langkah.
 */
export function PaketPicker() {
  const navigate = useNavigate()
  const [need, setNeed] = useState<Need | null>(null)
  return (
    <Card aria-labelledby="pilih-h" className="overflow-hidden">
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <div>
          <Badge tone="brand" className="mb-2"><Sparkles size={12} aria-hidden="true" />Bantu pilihkan</Badge>
          <h2 id="pilih-h" className="text-title font-bold tracking-tight">Bingung mulai dari mana?</h2>
          <p className="mt-1 text-ink-secondary">Ceritakan mau bikin apa. Kami carikan paket yang pas, lalu langsung kami siapkan.</p>
        </div>
        <div role="radiogroup" aria-label="Kamu mau bikin apa?" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {NEEDS.map((n) => {
            const on = need === n.id
            return (
              <button key={n.id} type="button" role="radio" aria-checked={on} aria-label={n.label} onClick={() => setNeed(n.id)} className={cn(card(on), 'flex-col')}>
                <span aria-hidden="true" className="block h-28 w-full overflow-hidden bg-surface-subtle p-2 transition-transform duration-200 group-hover/tile:scale-[1.03] motion-reduce:transition-none"><NeedArt kind={n.id} /></span>
                <span className="flex flex-col gap-0.5 p-4">
                  <span className="flex items-center justify-between gap-2 font-semibold">{n.label}{on && <Check size={16} strokeWidth={3} aria-hidden="true" className="text-brand-700" />}</span>
                  <span className="text-caption text-ink-muted">{n.hint}</span>
                </span>
              </button>
            )
          })}
        </div>
        {need && (
          <div className="fade-up flex justify-end">
            <Button variant="primary" onClick={() => navigate(`/pilih-paket/${need}`)}>Lanjut<ArrowRight size={16} aria-hidden="true" /></Button>
          </div>
        )}
      </div>
    </Card>
  )
}
