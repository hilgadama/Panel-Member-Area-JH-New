import { Server } from 'lucide-react'
import { useState } from 'react'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { VpsServer, VpsStatus } from '../api/types'
import { VPS_PRODUCTS } from '../lib/vps'
import { formatRupiah, formatTanggal } from '../lib/format'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { DataList } from '../components/ui/DataList'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { LinkButton } from '../components/ui/Button'
import { PageSkeleton } from '../components/ui/Skeleton'
import { cn } from '../components/ui/cn'
import { PlanGrid } from './planCards'

const PRODUCTS = VPS_PRODUCTS

export const VPS_STATUS: Record<VpsStatus, { tone: 'ok' | 'crit' | 'info'; label: string }> = {
  berjalan: { tone: 'ok', label: 'Berjalan' }, mati: { tone: 'crit', label: 'Mati' }, memulai: { tone: 'info', label: 'Sedang memulai' }, mematikan: { tone: 'info', label: 'Sedang mati' }, dipasang: { tone: 'info', label: 'Sedang dipasang' },
}

export function VpsPage() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync(() => api.listVpsServers(), [api], version)
  if (loading || !data) return <PageSkeleton />
  return (
    <>
      <PageHeader title="Server saya" description="Daftar VPS milikmu beserta statusnya."
        actions={data.length > 0 ? <LinkButton to="/vps/produk" variant="primary"><Server size={16} aria-hidden="true" />Beli server</LinkButton> : undefined} />
      {data.length === 0 ? (
        <>
          <div className="mb-5 max-w-prose"><h2 className="text-title font-semibold">Belum ada server</h2><p className="text-ink-muted">Pilih jenis VPS yang cocok untuk aplikasimu. Harga di bawah adalah paket terkecil tiap jenis.</p></div>
          <div className="grid gap-4 md:grid-cols-3">
            {VPS_PRODUCTS.map((p) => (
              <Card key={p.id} className="flex flex-col gap-1.5 p-6">
                <h3 className="text-title font-semibold">{p.name}</h3>
                <p className="text-ink-muted">{p.text}</p>
                <p className="pt-2 text-caption text-ink-muted">mulai <b className="text-heading font-bold text-ink tabular-nums">{formatRupiah(p.plans[0].price)}</b>/bln</p>
                <div className="mt-auto pt-4"><LinkButton to="/vps/produk" variant="secondary" full>Lihat produk VPS</LinkButton></div>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <DataList<VpsServer> rows={data} label="Server saya"
          columns={[
            { header: 'Server', width: 'minmax(0,1.5fr)', primary: true, cell: (r) => <><span className="block truncate">{r.name}</span><span className="text-caption font-normal text-ink-muted">{r.product} · {r.plan}</span></> },
            { header: 'OS', width: 'minmax(0,1.2fr)', cell: (r) => <span className="block truncate">{r.os}</span> },
            { header: 'IP', cell: (r) => <span className="font-mono text-mono-sm">{r.ip}</span> },
            { header: 'Status', cell: (r) => <Badge tone={VPS_STATUS[r.status].tone} dot>{VPS_STATUS[r.status].label}</Badge> },
            { header: 'Berlaku sampai', cell: (r) => <span className="tabular-nums">{formatTanggal(r.expires)}</span> },
          ]}
          actions={(r) => <LinkButton to={`/vps/${r.id}`} variant="secondary" size="sm" aria-label={`Kelola server ${r.name}`}>Kelola</LinkButton>} />
      )}
    </>
  )
}

export function VpsProdukPage() {
  const api = useApi()
  const { loading } = useAsync(() => api.getCustomer(), [api])
  const [sel, setSel] = useState(PRODUCTS[0].id)
  if (loading) return <PageSkeleton />
  const product = PRODUCTS.find((p) => p.id === sel) ?? PRODUCTS[0]
  return (
    <>
      <PageHeader title="Produk VPS" description="Pilih jenis server, lalu pilih paket harganya." />
      <div role="group" aria-label="Jenis VPS" className="grid gap-4 md:grid-cols-3">
        {PRODUCTS.map((p) => (
          <button key={p.id} type="button" aria-pressed={sel === p.id} onClick={() => setSel(p.id)}
            className={cn('cursor-pointer rounded-lg border p-5 text-left text-ink', 'bg-surface', sel === p.id ? 'border-brand-500 ring-1 ring-brand-500' : 'border-transparent')}>
            <b className="block text-title font-semibold">{p.name}</b><span className="text-ink-secondary">{p.text}</span>
          </button>
        ))}
      </div>
      <h2 className="mb-3 mt-6 text-title font-semibold">Paket {product.name}</h2>
      <PlanGrid plans={product.plans} cta="Pilih paket" />
    </>
  )
}
