import { MoreHorizontal, Search, Server, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { HostingSummary } from '../api/types'
import { useAsync } from '../api/useAsync'
import { IllustrationWell } from '../components/art/Illustration'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { buttonClass, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dropdown } from '../components/ui/Dropdown'
import { Select, TextInput } from '../components/ui/Field'
import { PageSkeleton } from '../components/ui/Skeleton'
import { nextSort, type Sort } from '../components/ui/SortHeader'
import { formatTanggal } from '../lib/format'

const ITEM = 'flex min-h-9 w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.5 text-left hover:bg-hover'

type SortKey = 'plan' | 'domain' | 'status' | 'due'

const namaPaket = (h: HostingSummary) => `Agentic Hosting - ${h.plan}`
/** Yang perlu ditindak didahulukan saat diurutkan menaik. */
const urutanStatus = (h: HostingSummary) => (h.status === 'akan-terminated' ? 0 : 1)

const URUTAN: { label: string; sort: Sort<SortKey> }[] = [
  { label: 'Berlaku paling dekat', sort: { key: 'due', dir: 'asc' } },
  { label: 'Berlaku paling lama', sort: { key: 'due', dir: 'desc' } },
  { label: 'Paket A–Z', sort: { key: 'plan', dir: 'asc' } },
  { label: 'Paket Z–A', sort: { key: 'plan', dir: 'desc' } },
  { label: 'Domain A–Z', sort: { key: 'domain', dir: 'asc' } },
  { label: 'Domain Z–A', sort: { key: 'domain', dir: 'desc' } },
  { label: 'Akan terminated dulu', sort: { key: 'status', dir: 'asc' } },
  { label: 'Aktif dulu', sort: { key: 'status', dir: 'desc' } },
]
const nilaiUrutan = (s: Sort<SortKey>) => `${s.key}-${s.dir}`

function urutkan(rows: HostingSummary[], { key, dir }: Sort<SortKey>) {
  const arah = dir === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    if (key === 'status') return arah * (urutanStatus(a) - urutanStatus(b))
    if (key === 'plan') return arah * namaPaket(a).localeCompare(namaPaket(b), 'id')
    if (key === 'domain') return arah * a.domain.localeCompare(b.domain, 'id')
    // Tanpa tanggal selalu di bawah, ke arah mana pun diurutkan.
    if (!a.dueDate || !b.dueDate) return Number(!a.dueDate) - Number(!b.dueDate)
    return arah * a.dueDate.localeCompare(b.dueDate)
  })
}

function BeliBaru() {
  return <LinkButton to="/hosting/beli" variant="secondary" size="sm" className="!text-brand-600"><ShoppingCart size={16} aria-hidden="true" />Beli hosting baru</LinkButton>
}

/** Titik tiga di tiap baris: jalan pintas ke perpanjang, info paket, dan pemakaian resource. */
function AksiLain({ h }: { h: HostingSummary }) {
  const navigate = useNavigate()
  const nama = h.serviceName ?? h.domain
  const ke = (close: () => void, to: string) => () => { close(); navigate(to) }
  return (
    <Dropdown label={`Menu ${nama}`} bare panelClassName="w-52" triggerClassName={buttonClass('secondary', 'sm') + ' !px-2'} trigger={<MoreHorizontal size={16} aria-hidden="true" />}>
      {(close) => (
        <>
          <button type="button" role="menuitem" className={ITEM} onClick={ke(close, `/hosting/perpanjang?hosting=${h.id}`)}>Perpanjang</button>
          <button type="button" role="menuitem" className={ITEM} onClick={ke(close, `/hosting/${h.id}/paket`)}>Info paket</button>
          <button type="button" role="menuitem" className={ITEM} onClick={ke(close, `/hosting/${h.id}/resource`)}>Pemakaian resource</button>
        </>
      )}
    </Dropdown>
  )
}

function HostingKosong() {
  return (
    <>
      <PageHeader title="Hosting" description="Layanan hosting yang sedang aktif." />
      <Card aria-labelledby="hosting-kosong-h" className="grid items-center gap-4 p-2 md:grid-cols-2">
        <IllustrationWell kind="hosting" />
        <div className="flex flex-col items-start gap-3 p-4 md:p-6">
          <h2 id="hosting-kosong-h" className="text-heading font-bold tracking-tight">Belum ada hosting yang aktif</h2>
          <p className="max-w-md text-ink-secondary">Pilih paket yang pas, dan websitemu bisa online dalam hitungan menit.</p>
          <div className="pt-1"><LinkButton to="/hosting/beli" variant="primary"><ShoppingCart size={16} aria-hidden="true" />Beli hosting baru</LinkButton></div>
        </div>
      </Card>
    </>
  )
}

/** Menu Hosting: tabel layanan hosting yang masih berjalan. */
export function HostingListPage() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync(() => api.listHostings(), [api], version)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('semua')
  const [sort, setSort] = useState<Sort<SortKey>>({ key: 'due', dir: 'asc' })
  if (loading || !data) return <PageSkeleton />
  // Yang hampir mati masih jalan, jadi ikut tampil dengan statusnya.
  const aktif = data.filter((h) => h.status === 'aktif' || h.status === 'akan-terminated')
  if (aktif.length === 0) return <HostingKosong />
  const q = query.trim().toLowerCase()
  const cocok = aktif.filter((h) => (status === 'semua' || h.status === status) && (!q || namaPaket(h).toLowerCase().includes(q) || h.domain.toLowerCase().includes(q)))
  return (
    <>
      <PageHeader title="Hosting" description="Layanan hosting yang sedang aktif." actions={<BeliBaru />} />
      <div className="@container">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <TextInput type="search" aria-label="Cari hosting" placeholder="Cari paket atau domain" value={query} onChange={(e) => setQuery(e.target.value)} className="!pl-10" />
        </div>
        <div className="w-44 max-sm:w-full">
          <Select aria-label="Filter status hosting" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="semua">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="akan-terminated">Akan terminated</option>
          </Select>
        </div>
        {/* Di tampilan kartu judul kolom hilang, jadi urutan dipilih di sini. */}
        <div className="w-52 max-sm:w-full @2xl:hidden">
          <Select aria-label="Urutkan hosting" value={nilaiUrutan(sort)} onChange={(e) => setSort(URUTAN.find((u) => nilaiUrutan(u.sort) === e.target.value)!.sort)}>
            {URUTAN.map((u) => <option key={u.label} value={nilaiUrutan(u.sort)}>{u.label}</option>)}
          </Select>
        </div>
      </div>
      <DataList<HostingSummary> rows={urutkan(cocok, sort)} label="Hosting aktif" actionsWidth="12rem"
        sort={sort} onSort={(k) => setSort((s) => nextSort(s, k as SortKey))}
        kosong="Tidak ada hosting yang cocok. Coba kata lain atau ubah filter status."
        columns={[
          { header: 'Paket', sortKey: 'plan', width: 'minmax(0,2.1fr)', primary: true, cell: (r) => <span className="flex items-center gap-2"><Server size={16} aria-hidden="true" className="shrink-0 text-ink-muted" /><span>{namaPaket(r)}</span></span> },
          { header: 'Domain', sortKey: 'domain', width: 'minmax(0,1.4fr)', cell: (r) => <span className="truncate">{r.domain}</span> },
          { header: 'Status', sortKey: 'status', width: 'minmax(0,1.2fr)', cell: (r) => <Badge tone={r.status === 'aktif' ? 'ok' : 'crit'} dot>{r.statusLabel}</Badge> },
          { header: 'Berlaku sampai', sortKey: 'due', cell: (r) => (r.dueDate ? <span className="tabular-nums">{formatTanggal(r.dueDate)}</span> : <span className="text-ink-muted">-</span>) },
        ]}
        actions={(r) => (
          <span className="flex items-center justify-end gap-2">
            <LinkButton to={`/hosting/${r.id}`} variant="secondary" size="sm" aria-label={`Kelola hosting ${r.domain}`}>Kelola hosting</LinkButton>
            <AksiLain h={r} />
          </span>
        )} />
      </div>
    </>
  )
}
