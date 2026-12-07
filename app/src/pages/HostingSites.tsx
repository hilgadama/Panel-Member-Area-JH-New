import { ArrowDown, ArrowUp, ChevronsUpDown, Search } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { HostingApp, SiteItem } from '../api/types'
import { useAsync } from '../api/useAsync'
import { Illustration } from '../components/art/Illustration'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Select, TextInput } from '../components/ui/Field'
import { PAGE_SIZES, Pagination } from '../components/ui/Pagination'
import { ListSkeleton } from '../components/ui/Skeleton'
import { cn } from '../components/ui/cn'
import { CreateWebsite } from './CreateWebsite'
import { SITE_STATUS, SiteMenu, WpAdminLink } from './siteList'

type SortKey = 'name' | 'domain' | 'jenis' | 'status'
type Sort = { key: SortKey; dir: 'asc' | 'desc' }

const jenisOf = (r: HostingApp) => r.app ?? r.tech
const STATUS_ORDER = { aktif: 0, deploy: 1, berhenti: 2 } as const

/** Nama jenis website, tanpa logo. */
function Jenis({ r }: { r: HostingApp }) {
  return <span className="block truncate text-ink-secondary">{jenisOf(r)}</span>
}

/** Judul kolom yang bisa diklik untuk mengurutkan. */
function SortHeader({ label, k, sort, onSort, className }: { label: string; k: SortKey; sort: Sort | null; onSort: (k: SortKey) => void; className?: string }) {
  const active = sort?.key === k
  const Icon = !active ? ChevronsUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <div role="columnheader" aria-sort={active && sort ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={className}>
      <button type="button" onClick={() => onSort(k)}
        className={cn('-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-xs border-0 bg-transparent px-1.5 py-1 text-caption-strong font-semibold transition-colors hover:bg-hover hover:text-ink motion-reduce:transition-none', active ? 'text-ink' : 'text-ink-muted')}>
        {label}<Icon size={13} aria-hidden="true" className={active ? 'text-brand-500' : 'opacity-60'} />
      </button>
    </div>
  )
}

const COLS = { '--cols': 'minmax(0,1.3fr) minmax(0,1.7fr) minmax(0,1fr) minmax(0,0.9fr) 9rem' } as CSSProperties

/** Daftar website di satu hosting: cari, filter status, urutkan per kolom, lalu kelola, buka WP Admin, atau menu lain. */
export function HostingSites({ hostingId }: { hostingId: string }) {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync(() => api.listApps(hostingId), [api, hostingId], version)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('semua')
  const [sort, setSort] = useState<Sort | null>(null)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const hit = (data ?? []).filter((r) => (status === 'semua' || r.status === status) && (!q || r.name.toLowerCase().includes(q) || r.domain.toLowerCase().includes(q) || jenisOf(r).toLowerCase().includes(q)))
    if (!sort) return hit
    const val = (r: HostingApp): string | number => (sort.key === 'name' ? r.name : sort.key === 'domain' ? r.domain : sort.key === 'jenis' ? jenisOf(r) : STATUS_ORDER[r.status])
    return [...hit].sort((a, b) => {
      const x = val(a), y = val(b)
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id')
      return sort.dir === 'asc' ? c : -c
    })
  }, [data, query, status, sort])

  if (loading || !data) return <ListSkeleton />

  const header = <PageHeader title="Website" description="Website dan aplikasi yang berjalan di hosting ini, termasuk berbasis Docker." actions={<CreateWebsite hostingId={hostingId} />} />
  if (data.length === 0) {
    return (
      <>
        {header}
        <Card className="flex flex-col items-center px-6 py-10 text-center">
          <Illustration kind="hosting" />
          <h2 className="mt-4 text-title font-semibold">Belum ada website</h2>
          <p className="mx-auto mt-1 max-w-sm text-ink-muted">Pasang WordPress, jalankan container Docker, atau unggah kode sendiri.</p>
        </Card>
      </>
    )
  }

  const onSort = (k: SortKey) => { setSort((s) => (s?.key === k ? { key: k, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: k, dir: 'asc' })); setPage(1) }
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const current = Math.min(page, pages)
  const shown = rows.slice((current - 1) * size, current * size)
  const site = (r: HostingApp): SiteItem => ({ ...r, hostingId, hostingDomain: '', hostingName: '' })

  return (
    <>
      {header}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <TextInput type="search" aria-label="Cari website" placeholder="Cari nama, domain, atau jenis" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} className="!rounded-pill !border-line-2 !pl-10 hover:!border-line-strong" />
        </div>
        <div className="w-44 max-sm:w-full">
          <Select aria-label="Filter status website" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="!rounded-pill !border-line-2 hover:!border-line-strong">
            <option value="semua">Semua status</option>
            {Object.entries(SITE_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </Select>
        </div>
      </div>

      <div role="table" aria-label="Website" className="rounded-xl border border-line bg-surface">
        <div role="row" style={COLS} className="hidden items-center gap-4 border-b border-line px-5 pb-2 pt-3 md:grid md:[grid-template-columns:var(--cols)]">
          <SortHeader label="Nama Website" k="name" sort={sort} onSort={onSort} />
          <SortHeader label="Domain" k="domain" sort={sort} onSort={onSort} />
          <SortHeader label="Jenis" k="jenis" sort={sort} onSort={onSort} />
          <SortHeader label="Status" k="status" sort={sort} onSort={onSort} />
          <div role="columnheader" className="sr-only">Aksi</div>
        </div>
        {shown.length === 0 ? (
          <p className="px-5 py-10 text-center text-ink-muted">Tidak ada website yang cocok. Coba kata lain atau ubah filter status.</p>
        ) : shown.map((r) => (
          <div key={r.id} role="row" style={COLS} className="row-line grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-hover motion-reduce:transition-none md:px-5 md:[grid-template-columns:var(--cols)]">
            <div role="cell" className="min-w-0 truncate font-semibold">{r.name}</div>
            <div role="cell" className="min-w-0 truncate text-ink-secondary max-md:col-start-1 max-md:text-caption">{r.domain}</div>
            <div role="cell" className="min-w-0 max-md:col-start-1 max-md:text-caption"><Jenis r={r} /></div>
            <div role="cell" className="max-md:col-start-2 max-md:row-start-1 max-md:justify-self-end"><Badge tone={SITE_STATUS[r.status].tone} dot>{SITE_STATUS[r.status].label}</Badge></div>
            <div role="cell" className="flex items-center justify-end gap-2 max-md:col-span-2 max-md:mt-1.5 max-md:justify-start">
              {r.tech === 'WordPress' ? <WpAdminLink domain={r.domain} /> : <span aria-hidden="true" className="hidden size-8 md:block" />}
              <LinkButton to={`/hosting/${hostingId}/website/${r.id}`} size="sm" variant="secondary" aria-label={`Kelola ${r.domain}`}>Kelola</LinkButton>
              <SiteMenu site={site(r)} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3">
        <Pagination id={`situs-${hostingId}`} sizes={PAGE_SIZES} total={rows.length} page={current} pageSize={size} onPage={setPage} onPageSize={(n) => { setSize(n); setPage(1) }} />
      </div>
    </>
  )
}
