import { Check, ExternalLink, Globe, MoreHorizontal, Plus, RefreshCw, CalendarClock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApi, useApiContext } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, Select, TextInput } from '../components/ui/Field'
import { RadioOption } from '../components/ui/RadioOption'
import { useToast } from '../components/ui/Toast'
import { cn } from '../components/ui/cn'
import { formatRupiah, formatTanggal } from '../lib/format'

/** Website Builder: belum punya layanan → kartu harga; sudah punya → daftar builder dan pasang domain per builder. */

type Builder = { id: string; plan: string; domain: string | null; status: 'aktif' | 'menunggu-domain' | 'proses'; until: string }

const PLANS = [
  { name: 'Builder Starter', price: 19000, note: 'Untuk profil usaha dan portofolio', features: ['1 website, 10 halaman', '100+ template siap pakai', 'SSL gratis', 'Subdomain gratis .jagoanbuilder.id'] },
  { name: 'Builder Pro', price: 39000, note: 'Untuk usaha yang mulai jualan online', popular: true, features: ['1 website, halaman tanpa batas', 'Toko online hingga 100 produk', 'Formulir dan WhatsApp chat', 'Pakai domain sendiri'] },
  { name: 'Builder Bisnis', price: 79000, note: 'Untuk toko dengan katalog besar', features: ['3 website, halaman tanpa batas', 'Produk tanpa batas', 'Pembayaran online dan ongkir', 'Prioritas bantuan 24/7'] },
]

const SEED: Builder[] = [
  { id: 'b1', plan: 'Builder Pro', domain: 'batiksekar.id', status: 'aktif', until: '2027-04-02' },
  { id: 'b2', plan: 'Builder Starter', domain: null, status: 'menunggu-domain', until: '2027-06-20' },
]

const STATUS = {
  aktif: <Badge tone="ok" dot>Aktif</Badge>,
  'menunggu-domain': <Badge tone="warn" dot>Menunggu domain</Badge>,
  proses: <Badge tone="info" dot>Memasang domain</Badge>,
}

export function BuilderPage() {
  const { scenario } = useApiContext()
  const [rows, setRows] = useState<Builder[]>(scenario === 'aktif' ? SEED : [])
  useEffect(() => setRows(scenario === 'aktif' ? SEED : []), [scenario])
  return (
    <>
      <PageHeader title="Website Builder" description="Bikin website tanpa koding dengan drag and drop, lalu pasang di domainmu."
        actions={rows.length > 0 ? <LinkButton to="/pesan?produk=builder" variant="secondary"><Plus size={16} aria-hidden="true" />Beli Builder Baru</LinkButton> : undefined} />
      {rows.length === 0 ? <PlanPricing title="Kamu belum punya Website Builder" text="Pilih paket, lalu pasang domain dan mulai mendesain. Semua paket sudah termasuk hosting dan SSL." plans={PLANS} href={(n) => `/pesan?produk=builder&paket=${encodeURIComponent(n)}`} /> : <BuilderList rows={rows} setRows={setRows} />}
    </>
  )
}

/** Kartu harga untuk layanan yang belum dimiliki. Paket `popular` mendapat tombol utama. */
export function PlanPricing({ title, text, plans, href }: { title: string; text: string; plans: { name: string; price: number; note: string; features: string[]; popular?: boolean }[]; href: (name: string) => string }) {
  return (
    <>
      <div className="mb-6 flex flex-col gap-1">
        <h2 className="text-title font-semibold">{title}</h2>
        <p className="text-ink-muted">{text}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <Card key={p.name} className={cn('flex flex-col gap-1.5 p-6', p.popular && 'border-brand-500 ring-1 ring-brand-500')}>
            <div className="flex items-center justify-between gap-2"><h3 className="text-title font-semibold">{p.name}</h3>{p.popular && <Badge tone="brand">Populer</Badge>}</div>
            <p className="text-ink-muted">{p.note}</p>
            <p className="pt-2 text-caption text-ink-muted"><b className="text-heading font-bold text-ink tabular-nums">{formatRupiah(p.price)}</b>/bln</p>
            <ul className="flex flex-col gap-2 py-4">
              {p.features.map((f) => <li key={f} className="flex items-start gap-2"><Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />{f}</li>)}
            </ul>
            <div className="mt-auto"><LinkButton to={href(p.name)} variant={p.popular ? 'primary' : 'secondary'} full>Pilih {p.name.split(' ').pop()}</LinkButton></div>
          </Card>
        ))}
      </div>
    </>
  )
}

function BuilderList({ rows, setRows }: { rows: Builder[]; setRows: (r: Builder[]) => void }) {
  const toast = useToast()
  const [target, setTarget] = useState<Builder | null>(null)
  const install = (b: Builder, domain: string) => {
    const next = rows.map((x) => (x.id === b.id ? { ...x, domain, status: 'proses' as const } : x))
    setRows(next)
    setTarget(null)
    toast.show(`Domain ${domain} sedang dipasang ke ${b.plan}`)
    setTimeout(() => setRows(next.map((x) => (x.id === b.id ? { ...x, status: 'aktif' as const } : x))), 1500)
  }
  return (
    <>
      <DataList label="Daftar Website Builder" rows={rows} actionsWidth="12rem"
        columns={[
          { header: 'Paket', primary: true, cell: (b) => <span>{b.plan}<span className="block text-caption font-normal text-ink-muted">ID {b.id.toUpperCase()}</span></span> },
          { header: 'Domain', width: 'minmax(0,1.3fr)', cell: (b) => (b.domain ? <span className="flex items-center gap-1.5"><Globe size={15} aria-hidden="true" className="text-ink-muted" />{b.domain}</span> : <span className="text-ink-muted">Belum dipasang</span>) },
          { header: 'Status', cell: (b) => STATUS[b.status] },
          { header: 'Berlaku sampai', cell: (b) => <span className="tabular-nums">{formatTanggal(b.until)}</span> },
        ]}
        actions={(b) => (
          <>
            {b.domain
              ? <Button size="sm" disabled={b.status === 'proses'} onClick={() => toast.show(`Editor ${b.domain} dibuka di tab baru (contoh)`)}><ExternalLink size={14} aria-hidden="true" />Buka Editor</Button>
              : <Button size="sm" onClick={() => setTarget(b)}>Pasang Domain</Button>}
            <Dropdown label={`Menu ${b.plan} ${b.id}`} trigger={<MoreHorizontal size={16} aria-hidden="true" />} panelClassName="min-w-52"
              triggerClassName="size-8 justify-center rounded-xs border border-line-2 bg-surface px-0 shadow-item hover:bg-surface-subtle">
              {(close) => (
                <>
                  <button type="button" role="menuitem" onClick={() => { close(); setTarget(b) }} className="flex w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-ink hover:bg-brand-500/10">
                    <RefreshCw size={16} aria-hidden="true" className="text-ink-muted" />{b.domain ? 'Ganti domain' : 'Pasang domain'}
                  </button>
                  <button type="button" role="menuitem" onClick={() => { close(); toast.show(`Tagihan perpanjangan ${b.plan} dibuat`) }} className="flex w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-ink hover:bg-brand-500/10">
                    <CalendarClock size={16} aria-hidden="true" className="text-ink-muted" />Perpanjang
                  </button>
                </>
              )}
            </Dropdown>
          </>
        )} />
      {target && <DomainDialog builder={target} taken={rows.flatMap((r) => (r.domain && r.id !== target.id ? [r.domain] : []))} onClose={() => setTarget(null)} onInstall={(d) => install(target, d)} />}
    </>
  )
}

/** Pilih domain untuk builder: domain di akun, subdomain gratis, atau domain dari tempat lain. */
function DomainDialog({ builder, taken, onClose, onInstall }: { builder: Builder; taken: string[]; onClose: () => void; onInstall: (domain: string) => void }) {
  const api = useApi()
  const { data } = useAsync(() => api.listDomains(), [api])
  const mine = (data ?? []).filter((d) => d.status === 'aktif' && !taken.includes(d.name)).map((d) => d.name)
  const [mode, setMode] = useState<'akun' | 'sub' | 'luar'>('akun')
  const [pick, setPick] = useState('')
  const [sub, setSub] = useState('')
  const [luar, setLuar] = useState('')
  const [err, setErr] = useState('')
  const chosen = mode === 'akun' ? pick || mine[0] || '' : mode === 'sub' ? (sub.trim() ? `${sub.trim().toLowerCase()}.jagoanbuilder.id` : '') : luar.trim().toLowerCase()
  const submit = () => {
    if (mode === 'sub' && !/^[a-z0-9-]{3,}$/.test(sub.trim().toLowerCase())) return setErr('Minimal 3 karakter: huruf, angka, atau tanda hubung.')
    if (mode === 'luar' && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(chosen)) return setErr('Tulis nama domain seperti tokoku.com')
    if (!chosen) return setErr('Pilih domain dulu.')
    onInstall(chosen)
  }
  return (
    <Dialog open title={`Pasang domain ke ${builder.plan}`} description="Website builder akan bisa dibuka lewat domain ini." onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={submit}>Pasang Domain</Button></>}>
      <div role="radiogroup" aria-label="Sumber domain" className="flex flex-col gap-2 pb-1">
        <RadioOption checked={mode === 'akun'} onSelect={() => { setMode('akun'); setErr('') }} title="Domain di akunmu" hint="DNS diatur otomatis" />
        {mode === 'akun' && (
          <div className="pb-2 pl-1">
            {mine.length
              ? <Field id="b-domain" label="Pilih domain"><Select id="b-domain" value={pick || mine[0]} onChange={(e) => setPick(e.target.value)}>{mine.map((d) => <option key={d}>{d}</option>)}</Select></Field>
              : <p className="text-ink-muted">Belum ada domain aktif di akunmu. Pakai subdomain gratis dulu atau domain dari tempat lain.</p>}
          </div>
        )}
        <RadioOption checked={mode === 'sub'} onSelect={() => { setMode('sub'); setErr('') }} title="Subdomain gratis" hint="Contoh: tokoku.jagoanbuilder.id" />
        {mode === 'sub' && (
          <div className="pb-2 pl-1">
            <Field id="b-sub" label="Nama subdomain" error={err}>
              <div className="flex items-stretch">
                <TextInput id="b-sub" className="rounded-r-none" value={sub} invalid={!!err} placeholder="tokoku" onChange={(e) => { setSub(e.target.value); setErr('') }} />
                <span className="flex items-center rounded-r-sm border border-l-0 border-line-strong bg-surface-subtle px-3 text-ink-muted">.jagoanbuilder.id</span>
              </div>
            </Field>
          </div>
        )}
        <RadioOption checked={mode === 'luar'} onSelect={() => { setMode('luar'); setErr('') }} title="Domain dari tempat lain" hint="Arahkan nameserver ke Jagoan Hosting setelah ini" />
        {mode === 'luar' && (
          <div className="pb-2 pl-1">
            <Field id="b-luar" label="Nama domain" error={err} hint="Nameserver: ns1.jagoanhosting.com dan ns2.jagoanhosting.com">
              <TextInput id="b-luar" value={luar} invalid={!!err} placeholder="tokoku.com" onChange={(e) => { setLuar(e.target.value); setErr('') }} />
            </Field>
          </div>
        )}
      </div>
    </Dialog>
  )
}
