import { Copy } from 'lucide-react'
import { useState } from 'react'
import { useApi } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Card } from '../components/ui/Card'
import { IconButton } from '../components/ui/IconButton'
import { PageSkeleton } from '../components/ui/Skeleton'
import { Switch } from '../components/ui/Switch'
import { useToast } from '../components/ui/Toast'
import { formatRupiah } from '../lib/format'

/** Tautan Knowledge base. Ganti ke alamat yang benar bila berbeda. */
export const KB_URL = 'https://www.jagoanhosting.com'

const NOTIFS = [
  { id: 'tagihan', label: 'Email tagihan dan jatuh tempo', text: 'Pengingat sebelum dan sesudah tagihan jatuh tempo.', on: true },
  { id: 'gangguan', label: 'Pemberitahuan gangguan layanan', text: 'Kabar saat server layananmu terdampak.', on: true },
  { id: 'wa', label: 'WhatsApp pembayaran', text: 'Konfirmasi pembayaran dan perpanjangan lewat WhatsApp.', on: true },
  { id: 'promo', label: 'Info produk dan promo', text: 'Kabar produk baru dan penawaran sesekali.', on: false },
]

export function NotifikasiPage() {
  const api = useApi()
  const toast = useToast()
  const { loading } = useAsync(() => api.getCustomer(), [api])
  const [state, setState] = useState<Record<string, boolean>>(() => Object.fromEntries(NOTIFS.map((n) => [n.id, n.on])))
  if (loading) return <PageSkeleton />
  return (
    <>
      <PageHeader title="Pengaturan notifikasi" description="Pilih kabar apa saja yang ingin kamu terima." />
      <Card aria-label="Pengaturan notifikasi">
        {NOTIFS.map((n) => (
          <div key={n.id} className="flex items-center gap-4 row-line px-6 py-4">
            <div className="min-w-0 flex-1"><b className="font-semibold">{n.label}</b><p className="text-ink-muted">{n.text}</p></div>
            <Switch checked={state[n.id]} label={n.label} onChange={(v) => { setState({ ...state, [n.id]: v }); toast.show('Pengaturan notifikasi disimpan') }} />
          </div>
        ))}
      </Card>
    </>
  )
}

const LINK = 'https://www.jagoanhosting.com/ref/dorothy'

export function AfiliasiPage() {
  const api = useApi()
  const { loading } = useAsync(() => api.getCustomer(), [api])
  if (loading) return <PageSkeleton />
  const stats = [
    { label: 'Klik tautan', value: '128' },
    { label: 'Mendaftar', value: '14' },
    { label: 'Komisi bulan ini', value: formatRupiah(350000) },
  ]
  return (
    <>
      <PageHeader title="Afiliasi" description="Ajak orang lain memakai Jagoan Hosting dan dapatkan komisi dari setiap pembelian mereka." />
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => <div key={s.label} className="rounded-xl border border-line bg-surface p-5"><p className="text-caption text-ink-secondary">{s.label}</p><p className="text-heading font-bold tabular-nums">{s.value}</p></div>)}
      </div>
    </>
  )
}

export function TautanRujukanPage() {
  const api = useApi()
  const toast = useToast()
  const { loading } = useAsync(() => api.getCustomer(), [api])
  if (loading) return <PageSkeleton />
  return (
    <>
      <PageHeader title="Tautan rujukan" description="Bagikan tautan ini. Komisi dihitung dari pembelian pertama orang yang mendaftar lewat tautanmu." />
      <Card aria-label="Tautan rujukanmu">
        <div className="flex items-center gap-2 p-5">
          <code className="min-w-0 flex-1 truncate rounded-sm border border-line bg-surface-subtle px-3 py-2 font-mono text-mono">{LINK}</code>
          <IconButton label="Salin tautan" icon={Copy} variant="secondary" onClick={() => { void navigator.clipboard?.writeText(LINK); toast.show('Tautan disalin') }} />
        </div>
      </Card>
    </>
  )
}
