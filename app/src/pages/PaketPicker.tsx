import { ArrowRight, Check, Gamepad2, Globe, Mail, Server, Sparkles, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { NEEDS, type Need } from '../lib/rekomendasi'

export const LOOK: Record<Need, { icon: LucideIcon; tone: string }> = {
  website: { icon: Globe, tone: 'bg-brand-50 text-brand-700' },
  email: { icon: Mail, tone: 'bg-success-subtle text-success' },
  game: { icon: Gamepad2, tone: 'bg-ink text-surface' },
  aplikasi: { icon: Server, tone: 'bg-surface-subtle text-ink-secondary' },
}

export const card = (on: boolean) => cn('group/tile relative flex cursor-pointer overflow-hidden rounded-xl border bg-surface text-left transition-all duration-200 motion-reduce:transition-none',
  on ? 'border-brand-500 shadow-raised ring-2 ring-brand-500/20' : 'border-line-2 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-raised motion-reduce:hover:translate-y-0')

/**
 * Awal Pemandu paket di Beranda: hanya pilihan kebutuhan. Setelah memilih, tombol Lanjut muncul dan membuka halaman
 * Pemandu paket (/pilih-paket/:kebutuhan), tempat pertanyaan lanjutan dan ringkasan dijawab langkah demi langkah.
 */
export function PaketPicker() {
  const navigate = useNavigate()
  const [need, setNeed] = useState<Need | null>(null)
  return (
    <Card aria-labelledby="pilih-h" className="overflow-hidden">
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <div>
          <Badge tone="brand" className="mb-2"><Sparkles size={12} aria-hidden="true" />Pemandu paket</Badge>
          <h2 id="pilih-h" className="text-title font-bold tracking-tight">Masih bingung mau pilih paket apa?</h2>
          <p className="mt-1 text-ink-secondary">Pilih yang mau kamu buat, kami carikan paket yang pas.</p>
        </div>
        <div role="radiogroup" aria-label="Kamu mau bikin apa?" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {NEEDS.map((n) => {
            const { icon: Icon, tone } = LOOK[n.id]
            const on = need === n.id
            return (
              <button key={n.id} type="button" role="radio" aria-checked={on} onClick={() => setNeed(n.id)} className={cn(card(on), 'flex-col')}>
                <span aria-hidden="true" className={cn('relative grid h-20 w-full place-items-center overflow-hidden', tone)}>
                  <span className="absolute -right-4 -top-6 size-20 rounded-pill bg-surface/30" />
                  <Icon size={34} strokeWidth={1.5} className="relative transition-transform duration-200 group-hover/tile:scale-110 motion-reduce:transition-none" />
                </span>
                <span className="flex items-center justify-between gap-2 p-4 font-semibold">{n.label}{on && <Check size={16} strokeWidth={3} aria-hidden="true" className="text-brand-700" />}</span>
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
