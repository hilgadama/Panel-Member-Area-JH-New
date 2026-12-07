import { ArrowRight, Check, CircleCheck, Minus } from 'lucide-react'
import { useState } from 'react'
import { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { Select } from '../components/ui/Field'
import { InfoTip } from '../components/ui/InfoTip'
import { formatRupiah } from '../lib/format'
import { HOSTING_COMPARE, HOSTING_DETAILS, HOSTING_PLANS, type HostingDetail } from '../lib/hostingPlans'

const LOKASI = [{ id: 'id', label: 'Server Indonesia' }, { id: 'sg', label: 'Server Singapura' }]

function PlanCard({ d, price }: { d: HostingDetail; price: number }) {
  const [lokasi, setLokasi] = useState('id')
  const hot = !!d.popular
  return (
    <section aria-labelledby={`paket-${d.id}`}
      className={cn('flex min-w-0 flex-col overflow-hidden rounded-xl border', hot ? 'border-2 border-brand-500 bg-surface shadow-raised' : 'border-line bg-surface md:mt-9')}>
      {hot && <p className="bg-brand-500 py-2 text-center text-caption-strong font-bold uppercase tracking-wider text-on-brand">Paling banyak dipilih</p>}
      <div className="flex flex-1 flex-col p-6">
        <h3 id={`paket-${d.id}`} className="text-heading font-bold uppercase tracking-wide">{d.short}</h3>
        <p className="mt-1 text-ink-muted">{d.tagline}</p>
        <p className="mt-4 flex items-baseline gap-1.5"><b className="text-display font-bold tabular-nums">{formatRupiah(price)}</b><span className="text-ink-muted">/bln</span></p>
        <ul className="mt-5 flex flex-col gap-3">
          {d.features.map((f) => (
            <li key={f.text} className="flex gap-2.5">
              <CircleCheck size={18} aria-hidden="true" className="mt-0.5 shrink-0 fill-brand-500 text-surface" />
              <span>
                <span className="inline-flex items-center gap-1"><span><b className="font-bold">{f.strong}</b> {f.text}</span>{f.tip && <InfoTip term={f.tip.term}>{f.tip.text}</InfoTip>}</span>
                {f.sub && <span className="block text-caption text-ink-muted">{f.sub}</span>}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-2.5 pt-6">
          <label htmlFor={`lokasi-${d.id}`} className="sr-only">Lokasi server paket {d.short}</label>
          <Select id={`lokasi-${d.id}`} value={lokasi} onChange={(e) => setLokasi(e.target.value)}>
            {LOKASI.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </Select>
          <LinkButton to={`/pesan?paket=${d.id}&lokasi=${lokasi}`} variant={hot ? 'primary' : 'secondary'} full className={hot ? 'btn-shine' : undefined}>
            Beli paket {d.short}<ArrowRight size={16} aria-hidden="true" />
          </LinkButton>
        </div>
      </div>
    </section>
  )
}

function Compare() {
  return (
    <section id="detail-paket" aria-labelledby="detail-paket-h" className="flex scroll-mt-6 flex-col gap-3">
      <div><h2 id="detail-paket-h" className="text-title font-semibold">Detail fitur semua paket</h2><p className="text-ink-muted">Bandingkan isi tiap paket sebelum memilih.</p></div>
      <Card className="overflow-x-auto px-5 py-2">
        <table className="w-full min-w-xl border-collapse text-left">
          <thead>
            <tr>
              <th scope="col" className="py-3 pr-4 font-semibold text-ink-muted">Fitur</th>
              {HOSTING_DETAILS.map((d) => <th key={d.id} scope="col" className={cn('w-1/5 px-2 py-3 text-center font-bold', d.popular && 'text-brand-600')}>{d.short}</th>)}
            </tr>
          </thead>
          {HOSTING_COMPARE.map((g) => (
            <tbody key={g.group}>
              <tr className="border-t border-line"><th colSpan={4} scope="colgroup" className="pb-1 pt-4 text-caption-strong font-semibold uppercase tracking-wide text-ink-muted">{g.group}</th></tr>
              {g.rows.map((r) => (
                <tr key={r.label} className="border-t border-line">
                  <th scope="row" className="py-3 pr-4 font-medium">{r.label}</th>
                  {r.values.map((v, k) => (
                    <td key={k} className="px-2 py-3 text-center tabular-nums">
                      {v === true ? <Check size={18} aria-label="Termasuk" className="mx-auto text-brand-500" />
                        : v === false ? <Minus size={18} aria-label="Tidak termasuk" className="mx-auto text-ink-muted" />
                        : v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </Card>
    </section>
  )
}

/** Tampilan Website dan Aplikasi saat pelanggan belum punya hosting: kartu paket lalu perbandingan fitur. */
export function HostingPlans() {
  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="pilih-hosting-h" className="flex flex-col gap-5">
        <div className="text-center">
          <h1 id="pilih-hosting-h" className="text-page font-bold">Pilih Paket Hosting untuk Mulai Membuat Website</h1>
          <p className="mt-1 text-ink-muted">Harga perpanjangan sama dengan harga beli, tanpa biaya kejutan.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {HOSTING_DETAILS.map((d, k) => <PlanCard key={d.id} d={d} price={HOSTING_PLANS[k].price} />)}
        </div>
      </section>
      <Compare />
    </div>
  )
}
