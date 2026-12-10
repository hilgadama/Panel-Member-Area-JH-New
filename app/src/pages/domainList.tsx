import { ArrowLeftRight, ChevronDown, Globe, Plus, Search, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { DomainItem, ServiceStatus } from '../api/types'
import { useAsync } from '../api/useAsync'
import { IllustrationWell } from '../components/art/Illustration'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button, buttonClass, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, Select, TextInput } from '../components/ui/Field'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { formatTanggal } from '../lib/format'
import { domainMenuFor } from '../lib/domainMenu'
import { STATUS_TONE } from './Ringkasan'

const STATUS_LABEL: Record<ServiceStatus, string> = {
  aktif: 'Aktif', 'menunggu-data': 'Menunggu data', 'menunggu-pembayaran': 'Menunggu pembayaran', 'akan-terminated': 'Akan dihentikan', berhenti: 'Dihentikan', berakhir: 'Berakhir',
}
const ITEM = 'flex min-h-9 w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.5 text-left hover:bg-hover'

/** Belum punya domain: ajakan yang positif, dengan dua jalan masuk. */
function DomainKosong() {
  return (
    <>
      <PageHeader title="Domain" description="Nama alamat websitemu, seperti tokokamu.com." />
      <Card aria-labelledby="domain-kosong-h" className="grid items-center gap-4 p-2 md:grid-cols-2">
        <IllustrationWell kind="domain" />
        <div className="flex flex-col items-start gap-3 p-4 md:p-6">
          <h2 id="domain-kosong-h" className="text-heading font-bold tracking-tight">Tambahkan domain agar websitemu terhubung</h2>
          <p className="max-w-md text-ink-secondary">Pilih nama yang mudah diingat, lalu pasang di website dan email bisnismu. Sudah punya domain di tempat lain? Pindahkan ke sini supaya semuanya terkelola di satu tempat.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <LinkButton to="/domain/daftar" variant="primary"><ShoppingCart size={16} aria-hidden="true" />Beli Domain Baru</LinkButton>
            <LinkButton to="/domain/transfer" variant="secondary"><ArrowLeftRight size={16} aria-hidden="true" />Transfer Domain</LinkButton>
          </div>
        </div>
      </Card>
    </>
  )
}

/** Tombol Tambah Domain: domain baru, transfer, atau domain eksternal. */
function TambahDomain({ onExternal }: { onExternal: () => void }) {
  const navigate = useNavigate()
  return (
    <Dropdown label="Tambah domain" panelClassName="w-60" bare triggerClassName={buttonClass('primary', 'sm')}
      trigger={<><Plus size={16} aria-hidden="true" />Tambah Domain</>}>
      {(close) => (
        <>
          <button type="button" role="menuitem" className={ITEM} onClick={() => { close(); navigate('/domain/daftar') }}>Tambah domain baru</button>
          <button type="button" role="menuitem" className={ITEM} onClick={() => { close(); navigate('/domain/transfer') }}>Transfer domain</button>
          <button type="button" role="menuitem" className={ITEM} onClick={() => { close(); onExternal() }}>Domain eksternal</button>
        </>
      )}
    </Dropdown>
  )
}

/** Tombol Kelola: membuka daftar bagian yang bisa diatur untuk domain ini. */
function KelolaMenu({ d }: { d: DomainItem }) {
  const navigate = useNavigate()
  return (
    <Dropdown label={`Kelola ${d.name}`} panelClassName="w-56" bare triggerClassName={buttonClass('secondary', 'sm')}
      trigger={<>Kelola<ChevronDown size={14} aria-hidden="true" /></>}>
      {(close) => domainMenuFor(d.type).map((s) => <button key={s.slug} type="button" role="menuitem" className={ITEM} onClick={() => { close(); navigate(`/domain/${d.id}/${s.slug}`) }}>{s.label}</button>)}
    </Dropdown>
  )
}

function Tabel({ id, title, rows }: { id: string; title: string; rows: DomainItem[] }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="flex items-center gap-2 px-1 text-title font-semibold">{title}<span className="text-caption-strong font-bold text-ink-muted tabular-nums">{rows.length}</span></h2>
      <DataList<DomainItem> rows={rows} label={title} actionsWidth="7rem"
        columns={[
          { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="flex items-center gap-2"><Globe size={16} aria-hidden="true" className="shrink-0 text-ink-muted" /><span className="truncate">{r.name}</span></span> },
          { header: 'Status', width: 'minmax(0,1.5fr)', cell: (r) => <Badge tone={STATUS_TONE[r.status]} dot>{r.statusLabel}</Badge> },
          { header: 'Berlaku sampai', cell: (r) => (r.expires ? <span className="tabular-nums">{formatTanggal(r.expires)}</span> : <span className="text-ink-muted">-</span>) },
        ]}
        actions={(r) => <KelolaMenu d={r} />} />
    </section>
  )
}

function ExternalDialog({ onClose }: { onClose: () => void }) {
  const api = useApi()
  const toast = useToast()
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()
  const save = async () => {
    const v = name.trim().toLowerCase()
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v)) { setError('Isi nama domain yang valid, contoh tokoku.com.'); return }
    const r = await api.addExternalDomain(v)
    toast.show(`${r.name} ditambahkan. Arahkan nameserver-nya untuk mengaktifkan.`)
    onClose()
  }
  return (
    <Dialog open title="Hubungkan domain eksternal" description="Untuk domain yang dibeli di tempat lain tapi DNS-nya ingin kamu kelola di sini." onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={save}>Hubungkan</Button></>}>
      <Field id="domain-eksternal" label="Nama domain" error={error}><TextInput id="domain-eksternal" invalid={!!error} value={name} onChange={(e) => { setName(e.target.value); setError(undefined) }} placeholder="contoh: tokoku.com" /></Field>
    </Dialog>
  )
}

export function DomainPage() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync(() => api.listDomains(), [api], version)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'semua' | ServiceStatus>('semua')
  const [ext, setExt] = useState(false)
  if (loading || !data) return <PageSkeleton />
  if (data.length === 0) return <DomainKosong />
  const needle = q.trim().toLowerCase()
  const shown = data.filter((d) => d.name.includes(needle) && (status === 'semua' || d.status === status))
  const dibeli = shown.filter((d) => d.type === 'dibeli')
  const luar = shown.filter((d) => d.type === 'luar')
  const statuses = [...new Set(data.map((d) => d.status))]
  return (
    <>
      <PageHeader title="Domain" description="Domain yang kamu beli di Jagoan Hosting dan domain eksternal yang kamu kelola di sini." actions={<TambahDomain onExternal={() => setExt(true)} />} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex h-10 min-w-60 flex-1 items-center gap-2 rounded-sm border border-line-strong bg-surface px-3 focus-within:border-brand-500 sm:max-w-sm">
          <Search size={16} aria-hidden="true" className="text-ink-muted" />
          <label htmlFor="cari-daftar-domain" className="sr-only">Cari domain</label>
          <input id="cari-daftar-domain" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari domain…" className="min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted" />
        </div>
        <label htmlFor="filter-status-domain" className="sr-only">Filter status</label>
        <Select id="filter-status-domain" value={status} onChange={(e) => setStatus(e.target.value as 'semua' | ServiceStatus)} className="w-auto">
          <option value="semua">Semua status</option>
          {statuses.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </Select>
      </div>
      <div className="flex flex-col gap-6">
        {dibeli.length > 0 && <Tabel id="domain-dibeli-h" title="Domain yang Dibeli" rows={dibeli} />}
        {luar.length > 0 && <Tabel id="domain-luar-h" title="Domain Eksternal" rows={luar} />}
        {shown.length === 0 && <p className="rounded-xl border border-line bg-surface px-6 py-8 text-center text-ink-muted">Tidak ada domain yang cocok. Coba kata lain atau pilih Semua status.</p>}
      </div>
      {ext && <ExternalDialog onClose={() => setExt(false)} />}
    </>
  )
}
