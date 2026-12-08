import { Check, CheckCircle2, MessageCircle, Search, X, XCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useApi, useApiContext } from '../api/ApiProvider'
import { TODAY } from '../api/fixtures'
import type { DomainItem, EmailService, TransferItem } from '../api/types'
import { checkTransfer, searchDomains, type DomainOffer } from '../lib/domains'
import { formatRupiah, formatTanggal } from '../lib/format'
import { useAsync } from '../api/useAsync'
import { IllustrationWell } from '../components/art/Illustration'
import { useChat } from '../components/layout/ChatWidget'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { DataList } from '../components/ui/DataList'
import { useToast } from '../components/ui/Toast'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, TextInput } from '../components/ui/Field'
import { PageSkeleton } from '../components/ui/Skeleton'

export function DaftarDomainPage() {
  const api = useApi()
  const { loading } = useAsync(() => api.getCustomer(), [api])
  const [q, setQ] = useState('')
  const [offers, setOffers] = useState<DomainOffer[]>([])
  const [picked, setPicked] = useState<string[]>([])
  if (loading) return <PageSkeleton />
  const search = (e: FormEvent) => { e.preventDefault(); setOffers(searchDomains(q)); setPicked([]) }
  const chosen = offers.filter((o) => picked.includes(o.name))
  const total = chosen.reduce((t, o) => t + o.priceYear, 0)
  const toggle = (name: string) => setPicked(picked.includes(name) ? picked.filter((n) => n !== name) : [...picked, name])
  return (
    <>
      <PageHeader title="Daftar domain" description="Cari nama domain untuk bisnismu. Domain .my.id mulai Rp 25.000 per tahun." />
      <Card className="grid gap-4 p-2 md:grid-cols-2">
        <IllustrationWell kind="domain" />
        <form onSubmit={search} className="flex flex-col justify-center gap-3 p-4">
          <Field id="cari-domain" label="Nama domain">
            <div className="flex h-10 items-center gap-2 rounded-sm border border-line-strong bg-surface pl-3 pr-1 focus-within:border-brand-500 max-md:h-12">
              <Search size={16} aria-hidden="true" className="text-ink-muted" />
              <TextInput id="cari-domain" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik nama domain…" className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 focus:ring-0" />
              <Button type="submit" variant="secondary" size="sm">Cari</Button>
            </div>
          </Field>
        </form>
      </Card>
      {offers.length > 0 && (
        <Card aria-label="Hasil pencarian domain" className="mt-4">
          {offers.map((o) => (
            <label key={o.name} className={`flex items-center gap-3 row-line px-5 py-3.5 ${o.free ? 'cursor-pointer hover:bg-surface-subtle' : 'opacity-70'}`}>
              <input type="checkbox" aria-label={o.name} disabled={!o.free} checked={picked.includes(o.name)} onChange={() => toggle(o.name)} className="size-4 accent-brand-500" />
              <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{o.name}</b><span className={o.free ? 'text-caption text-success' : 'text-caption text-critical'}>{o.free ? 'Tersedia' : 'Sudah dipakai'}</span></span>
              <span className="tabular-nums">{formatRupiah(o.priceYear)}<span className="text-caption text-ink-muted">/thn</span></span>
            </label>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-line bg-surface-subtle px-5 py-3.5">
            <span><b>{chosen.length} domain dipilih</b>{chosen.length > 0 && <> · <b className="tabular-nums">{formatRupiah(total)}</b></>}</span>
            {chosen.length > 0 && <LinkButton to="/pesan" variant="primary">Lanjut ke pemesanan</LinkButton>}
          </div>
        </Card>
      )}
    </>
  )
}

const TR_TONE = { menunggu: 'warn', diproses: 'info', selesai: 'ok' } as const
const TR_LABEL = { menunggu: 'Menunggu persetujuan', diproses: 'Diproses', selesai: 'Selesai' } as const

export function TransferDomainPage() {
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const { data: transfers, loading } = useAsync(() => api.listTransfers(), [api], version)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [errors, setErrors] = useState<{ name?: string; code?: string }>({})
  const [result, setResult] = useState<{ name: string; r: ReturnType<typeof checkTransfer> } | null>(null)
  const [sent, setSent] = useState(false)
  if (loading || !transfers) return <PageSkeleton />
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = { name: name.trim() ? undefined : 'Isi nama domain dulu.', code: code.trim() ? undefined : 'Isi kode transfer dulu.' }
    setErrors(next)
    setSent(false)
    setResult(!next.name && !next.code ? { name: name.trim().toLowerCase(), r: checkTransfer(name.trim()) } : null)
  }
  return (
    <>
      <PageHeader title="Transfer domain" description="Pindahkan domain dari registrar lain ke Jagoan Hosting. Kamu butuh kode transfer (EPP) dari registrar lama." />
      <Card className="max-w-2xl">
        <form onSubmit={submit} className="flex flex-col gap-4 p-5" noValidate>
          <Field id="tr-name" label="Nama domain" error={errors.name}><TextInput id="tr-name" value={name} invalid={!!errors.name} onChange={(e) => setName(e.target.value)} placeholder="contoh: tokoku.com" /></Field>
          <Field id="tr-code" label="Kode transfer (EPP)" error={errors.code}><TextInput id="tr-code" value={code} invalid={!!errors.code} onChange={(e) => setCode(e.target.value)} /></Field>
          <div><Button type="submit" variant="secondary">Cek transfer</Button></div>
        </form>
      </Card>
      {result && (
        <Card aria-label="Hasil cek transfer" className="mt-4 max-w-2xl p-5">
          <h2 className="flex items-center gap-2 text-title font-semibold">{result.r.eligible ? <CheckCircle2 size={18} className="text-success" aria-hidden="true" /> : <XCircle size={18} className="text-critical" aria-hidden="true" />}{result.r.eligible ? 'Domain bisa ditransfer' : 'Domain belum bisa ditransfer'}</h2>
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {result.r.checks.map((c) => (
              <li key={c.label} className="flex items-start gap-2">
                {c.ok ? <Check size={16} className="mt-0.5 text-success" aria-hidden="true" /> : <X size={16} className="mt-0.5 text-critical" aria-hidden="true" />}
                <span><span className="block">{c.label}</span>{!c.ok && c.fix && <span className="text-caption text-ink-muted">{c.fix}</span>}</span>
              </li>
            ))}
          </ul>
          {result.r.eligible && (
            <>
              <p className="mt-4 text-ink-secondary">Biaya transfer <b className="text-ink tabular-nums">{formatRupiah(result.r.fee)}</b>, sudah termasuk perpanjangan 1 tahun.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {!sent
                  ? <Button variant="primary" onClick={async () => { await api.createTransfer(result.name); setSent(true); toast.show('Permintaan transfer dikirim') }}>Ajukan transfer</Button>
                  : <LinkButton to="/pesan" variant="secondary">Lanjut ke pemesanan</LinkButton>}
              </div>
            </>
          )}
        </Card>
      )}
      {transfers.length > 0 && (
        <>
          <h2 className="mb-3 mt-6 text-title font-semibold">Permintaan transfer</h2>
          <DataList<TransferItem> rows={transfers} label="Permintaan transfer"
            columns={[
              { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.name}</span> },
              { header: 'Status', cell: (r) => <Badge tone={TR_TONE[r.status]} dot>{TR_LABEL[r.status]}</Badge> },
              { header: 'Dikirim', cell: (r) => <span className="tabular-nums">{formatTanggal(r.createdAt)}</span> },
            ]} />
        </>
      )}
    </>
  )
}

export function EarlyRenewalPage({ product }: { product: 'domain' | 'email' }) {
  return (
    <>
      <PageHeader title="Early renewal" description={`Perpanjang ${product} sebelum masa aktifnya mendekati habis.`} />
      <EarlyRenewalBody product={product} />
    </>
  )
}

/** Isi Early renewal tanpa judul, dipakai sebagai tab di Domain. */
export function EarlyRenewalBody({ product }: { product: 'domain' | 'email' }) {
  const api = useApi()
  const chat = useChat()
  const { data, loading } = useAsync(async () => ({ domains: await api.listDomains(), services: await api.listEmailServices() }), [api])
  if (loading || !data) return <PageSkeleton />
  const { domains, services } = data
  const eligible = domains.filter((d) => d.type === 'dibeli' && d.expires)
  return (
    <>
      {product === 'domain' ? (
        eligible.length === 0 ? <p className="rounded-xl border border-line bg-surface px-6 py-8 text-center text-ink-muted">Belum ada domain yang bisa diperpanjang lebih awal.</p> : (
          <>
            <p className="mb-3 max-w-prose text-ink-secondary">Perpanjangan lebih awal diproses lewat tim support supaya masa aktif barunya dihitung dengan benar.</p>
            <DataList<DomainItem> rows={eligible} label="Domain yang bisa diperpanjang lebih awal" actionsWidth="14rem"
              columns={[
                { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.name}</span> },
                { header: 'Berlaku sampai', cell: (r) => <span className="tabular-nums">{formatTanggal(r.expires ?? '')}</span> },
                { header: 'Sisa', cell: (r) => <span className="tabular-nums">Sisa {Math.round((Date.parse(r.expires ?? TODAY) - Date.parse(TODAY)) / 86400000)} hari</span> },
              ]}
              actions={(r) => <Button size="sm" variant="secondary" aria-label={`Ajukan lewat support ${r.name}`} onClick={() => chat.openWith(`Halo, saya ingin early renewal ${r.name}.`)}><MessageCircle size={14} aria-hidden="true" />Ajukan lewat support</Button>} />
          </>
        )
      ) : (
        services.length === 0 ? <p className="rounded-xl border border-line bg-surface px-6 py-8 text-center text-ink-muted">Belum ada layanan email yang bisa diperpanjang lebih awal.</p> : (
          <>
            <p className="mb-3 max-w-prose text-ink-secondary">Perpanjangan lebih awal diproses lewat tim support supaya masa aktif barunya dihitung dengan benar.</p>
            <DataList<EmailService> rows={services} label="Layanan email yang bisa diperpanjang lebih awal" actionsWidth="14rem"
              columns={[
                { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.domain}</span> },
                { header: 'Berlaku sampai', cell: (r) => <span className="tabular-nums">{formatTanggal(r.expires)}</span> },
                { header: 'Sisa', cell: (r) => <span className="tabular-nums">Sisa {Math.round((Date.parse(r.expires) - Date.parse(TODAY)) / 86400000)} hari</span> },
              ]}
              actions={(r) => <Button size="sm" variant="secondary" aria-label={`Ajukan lewat support ${r.domain}`} onClick={() => chat.openWith(`Halo, saya ingin early renewal email ${r.domain}.`)}><MessageCircle size={14} aria-hidden="true" />Ajukan lewat support</Button>} />
          </>
        )
      )}
    </>
  )
}

/** Menu Domain > DNS: pilih domain, lalu kelola rekamannya. */
export function DomainDnsIndexPage() {
  const api = useApi()
  const { data, loading } = useAsync(() => api.listDomains(), [api])
  if (loading || !data) return <PageSkeleton />
  return (
    <>
      <PageHeader title="DNS" description="Pilih domain untuk mengelola rekaman DNS dan nameserver-nya." />
      {data.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-10 text-center"><h2 className="text-title font-semibold">Belum ada domain</h2><p className="mx-auto mb-4 mt-1 max-w-sm text-ink-muted">Cari atau pindahkan domain dulu untuk mengatur DNS-nya.</p><LinkButton to="/domain/daftar" variant="secondary">Cari domain</LinkButton></div>
      ) : (
        <DataList<DomainItem> rows={data} label="Domain untuk DNS"
          columns={[{ header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.name}</span> }, { header: 'Jenis', cell: (r) => (r.type === 'dibeli' ? 'Dibeli di Jagoan' : 'Domain luar') }]}
          actions={(r) => <LinkButton to={`/domain/${r.id}/dns`} variant="secondary" size="sm" aria-label={`Kelola DNS ${r.name}`}>Kelola DNS</LinkButton>} />
      )}
    </>
  )
}
