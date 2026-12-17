import { MoreHorizontal, Server, ShoppingCart } from 'lucide-react'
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
import { PageSkeleton } from '../components/ui/Skeleton'
import { formatTanggal } from '../lib/format'

const ITEM = 'flex min-h-9 w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.5 text-left hover:bg-hover'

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
  if (loading || !data) return <PageSkeleton />
  // Yang hampir mati masih jalan, jadi ikut tampil dengan statusnya.
  const aktif = data.filter((h) => h.status === 'aktif' || h.status === 'akan-terminated')
  if (aktif.length === 0) return <HostingKosong />
  return (
    <>
      <PageHeader title="Hosting" description="Layanan hosting yang sedang aktif." actions={<BeliBaru />} />
      <DataList<HostingSummary> rows={aktif} label="Hosting aktif" actionsWidth="12rem"
        columns={[
          { header: 'Paket', width: 'minmax(0,2.1fr)', primary: true, cell: (r) => <span className="flex items-center gap-2"><Server size={16} aria-hidden="true" className="shrink-0 text-ink-muted" /><span>Agentic Hosting - {r.plan}</span></span> },
          { header: 'Domain', width: 'minmax(0,1.4fr)', cell: (r) => <span className="truncate">{r.domain}</span> },
          { header: 'Status', width: 'minmax(0,1.2fr)', cell: (r) => <Badge tone={r.status === 'aktif' ? 'ok' : 'crit'} dot>{r.statusLabel}</Badge> },
          { header: 'Berlaku sampai', cell: (r) => (r.dueDate ? <span className="tabular-nums">{formatTanggal(r.dueDate)}</span> : <span className="text-ink-muted">-</span>) },
        ]}
        actions={(r) => (
          <span className="flex items-center justify-end gap-2">
            <LinkButton to={`/hosting/${r.id}`} variant="secondary" size="sm" aria-label={`Kelola hosting ${r.domain}`}>Kelola hosting</LinkButton>
            <AksiLain h={r} />
          </span>
        )} />
    </>
  )
}
