import { ArrowRight, Check, Gamepad2, Globe, Mail, Monitor, RotateCcw, Server, ShoppingBag, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { formatRupiah } from '../lib/format'
import { GAME_PLANS } from '../lib/game'
import { FOLLOW_UP, GOALS, recommend, type Goal } from '../lib/rekomendasi'
import { VPS_PRODUCTS } from '../lib/vps'
import { EMAIL_PLANS } from './emailPages'
import { HOSTING_PLANS } from '../lib/hostingPlans'

const catalog = {
  hosting: HOSTING_PLANS,
  vps: { kvm: VPS_PRODUCTS[0].plans, managed: VPS_PRODUCTS[1].plans, windows: VPS_PRODUCTS[2].plans },
  email: EMAIL_PLANS,
  game: GAME_PLANS,
}
const ICON: Record<Goal, LucideIcon> = { website: Globe, toko: ShoppingBag, email: Mail, game: Gamepad2, vps: Server, windows: Monitor }

function Step({ n, children }: { n: number; children: string }) {
  return <p className="flex items-center gap-2 font-semibold"><span aria-hidden="true" className="grid size-6 place-items-center rounded-pill bg-ink text-caption-strong font-bold text-surface">{n}</span>{children}</p>
}

/** Pilih produk, jawab satu pertanyaan lanjutan sesuai produknya, lalu satu saran paket. */
export function PaketPicker() {
  const [goal, setGoal] = useState<Goal | null>(null)
  const [answer, setAnswer] = useState<string | null>(null)
  const follow = goal ? FOLLOW_UP[goal] : null
  const rec = goal && answer ? recommend(goal, answer, catalog) : null
  const pick = (g: Goal) => { setGoal(g); setAnswer(null) }
  const reset = () => { setGoal(null); setAnswer(null) }
  return (
    <section aria-labelledby="pilih-h" className="flex flex-col gap-3">
      <div><h2 id="pilih-h" className="text-title font-semibold">Belum yakin? Cari paket yang pas</h2><p className="text-ink-muted">Pilih kebutuhanmu, kami sarankan paketnya.</p></div>
      <Card className="grid gap-6 p-5 xl:grid-cols-5">
        <div className="flex flex-col gap-5 xl:col-span-3">
          <div role="radiogroup" aria-label="Kamu butuh apa?" className="flex flex-col gap-2.5">
            <Step n={1}>Kamu butuh apa?</Step>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {GOALS.map((g) => {
                const Icon = ICON[g.id]
                const on = goal === g.id
                return (
                  <button key={g.id} type="button" role="radio" aria-checked={on} onClick={() => pick(g.id)}
                    className={cn('flex cursor-pointer items-center gap-2.5 rounded-sm border p-2.5 text-left transition-colors motion-reduce:transition-none',
                      on ? 'border-brand-500 bg-brand-500/5 ring-1 ring-inset ring-brand-500' : 'border-line-2 bg-surface hover:border-line-strong hover:bg-surface-subtle')}>
                    <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-sm transition-colors motion-reduce:transition-none', on ? 'bg-brand-500 text-on-brand' : 'bg-surface-subtle text-ink-secondary')}><Icon size={18} /></span>
                    <span className="min-w-0"><span className="block font-semibold leading-tight">{g.label}</span><span className="block truncate text-caption text-ink-muted">{g.sub}</span></span>
                  </button>
                )
              })}
            </div>
          </div>
          {follow && (
            <div key={goal} role="radiogroup" aria-label={follow.question} className="fade-up flex flex-col gap-2.5">
              <Step n={2}>{follow.question}</Step>
              <div className="flex flex-wrap gap-2">
                {follow.answers.map((a) => {
                  const on = answer === a.id
                  return (
                    <button key={a.id} type="button" role="radio" aria-checked={on} onClick={() => setAnswer(a.id)}
                      className={cn('flex cursor-pointer items-center gap-2 rounded-pill border px-3.5 py-2 text-left transition-colors motion-reduce:transition-none',
                        on ? 'border-brand-500 bg-brand-500 text-on-brand' : 'border-line-2 bg-surface text-ink hover:border-line-strong')}>
                      {on && <Check size={14} aria-hidden="true" />}
                      <span className="font-semibold">{a.label}</span>
                      {a.hint && <span className={cn('text-caption', on ? 'text-on-brand/85' : 'text-ink-muted')}>· {a.hint}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
        <div className="xl:col-span-2" aria-live="polite">
          {rec ? (
            <div key={rec.plan.name} className="fade-up flex h-full flex-col gap-1.5 rounded-lg border border-line bg-surface-subtle p-4">
              <p className="text-caption-strong font-semibold text-ink-muted">Kami sarankan</p>
              <h3 className="text-title font-semibold">{rec.product} {rec.plan.name.replace(/^(Hosting|Email|Cloud VPS) /, '')}</h3>
              <p className="text-caption text-ink-muted">{rec.plan.spec}</p>
              <p className="text-ink-secondary">{rec.reason}</p>
              <p className="mt-1 text-caption text-ink-muted"><b className="text-heading font-bold text-ink tabular-nums">{formatRupiah(rec.plan.price)}</b>/bln</p>
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                <LinkButton to={rec.to} variant="secondary">Pilih paket ini<ArrowRight size={16} aria-hidden="true" /></LinkButton>
                <Button variant="ghost" onClick={reset}><RotateCcw size={14} aria-hidden="true" />Ulangi</Button>
              </div>
            </div>
          ) : (
            <div className="grid h-full min-h-28 place-items-center rounded-lg border border-dashed border-line-2 px-6 text-center text-ink-muted">
              {goal ? 'Satu pertanyaan lagi, lalu saran paket muncul di sini.' : 'Saran paket muncul di sini setelah kamu memilih kebutuhan.'}
            </div>
          )}
        </div>
      </Card>
    </section>
  )
}
