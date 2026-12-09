import { ArrowRight, Link2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import { PageHeader } from '../components/layout/Page'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, TextInput } from '../components/ui/Field'
import { RadioOption } from '../components/ui/RadioOption'
import { AI_PLAN } from '../lib/aiBuilder'
import { formatRupiah } from '../lib/format'

/** Durasi langganan; makin panjang makin hemat. */
export const AI_TERMS = [
  { months: 1, off: 0, label: '1 bulan' },
  { months: 12, off: 0.2, label: '12 bulan', hint: 'Hemat 20%' },
  { months: 24, off: 0.3, label: '24 bulan', hint: 'Hemat 30%' },
]
const SUFFIX = '.jagoanbuilder.id'

/** Form order AI Builder: nama website dan durasi. Alamatnya domain sementara acak; domain sendiri dipasang nanti di builder. Lanjut membuat tagihan lalu membuka dialog bayar. */
export function AiBuilderOrderPage() {
  const api = useApi()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [months, setMonths] = useState(12)
  const [errors, setErrors] = useState<{ name?: string }>({})
  const [busy, setBusy] = useState(false)
  const term = AI_TERMS.find((t) => t.months === months)!
  const monthly = Math.round(AI_PLAN.price * (1 - term.off))
  const total = monthly * months

  const submit = async () => {
    const e: typeof errors = {}
    if (!name.trim()) e.name = 'Isi nama website dulu.'
    setErrors(e)
    if (e.name) return
    setBusy(true)
    const inv = await api.placeOrder({ kind: 'ai', plan: AI_PLAN.name, priceMonthly: monthly, months, name: name.trim() })
    navigate(`/akun/tagihan?bayar=${inv.id}`)
  }

  return (
    <>
      <PageHeader title="Beli AI Builder" description="Satu langganan untuk satu website. Hosting dan SSL sudah termasuk." />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <section aria-labelledby="ab-name"><h2 id="ab-name" className="mb-3 text-title font-semibold">1. Nama website</h2>
            <div className="max-w-md">
              <Field id="ab-nama" label="Nama website" error={errors.name} hint="Bisa diganti nanti di AI Builder">
                <TextInput id="ab-nama" value={name} invalid={!!errors.name} placeholder="contoh: Salon Ayu Cantik" onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })) }} />
              </Field>
            </div>
          </section>
          <section aria-labelledby="ab-dom" className="flex max-w-xl gap-3 rounded-lg border border-line bg-surface-subtle p-4">
            <Link2 size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-ink-muted" />
            <div>
              <h2 id="ab-dom" className="font-semibold">Alamat website dibuat otomatis</h2>
              <p className="text-ink-secondary">Websitemu langsung online di alamat sementara, misalnya <b className="font-semibold text-ink">x7k2q9a{SUFFIX}</b>. Kalau sudah siap, pasang domain sendiri dari AI Builder.</p>
            </div>
          </section>
          <section aria-labelledby="ab-dur"><h2 id="ab-dur" className="mb-3 text-title font-semibold">2. Durasi</h2>
            <div role="radiogroup" aria-label="Durasi" className="flex flex-col gap-2">
              {AI_TERMS.map((t) => (
                <RadioOption key={t.months} checked={months === t.months} onSelect={() => setMonths(t.months)} title={t.label} hint={t.hint}
                  right={<span className="font-semibold tabular-nums">{formatRupiah(Math.round(AI_PLAN.price * (1 - t.off)) * t.months)}</span>} />
              ))}
            </div>
          </section>
        </div>
        <Card aria-label="Ringkasan pesanan" className="flex flex-col gap-2 p-5 lg:sticky lg:top-4">
          <h2 className="text-title font-semibold">Ringkasan</h2>
          <p className="text-ink-secondary">{AI_PLAN.name} · {term.label}</p>
          <p className="truncate text-ink-secondary">{name.trim() || 'Nama website belum diisi'}</p>
          <p className="truncate text-ink-secondary">Alamat sementara, dibuat otomatis</p>
          <p className="border-t border-line pt-3 text-caption text-ink-muted"><b className="text-heading font-bold text-ink tabular-nums">{formatRupiah(total)}</b>{months > 1 && ` · ${formatRupiah(monthly)}/bln`}</p>
          <Button variant="primary" full disabled={busy} onClick={submit}>{busy ? 'Menyiapkan tagihan…' : 'Lanjut ke pembayaran'}<ArrowRight size={16} aria-hidden="true" /></Button>
        </Card>
      </div>
    </>
  )
}
