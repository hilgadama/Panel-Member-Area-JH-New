import { ArrowRightLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { HostingSummary, MigrationItem } from '../api/types'
import { useAsync } from '../api/useAsync'
import { IllustrationWell } from '../components/art/Illustration'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Field, TextInput } from '../components/ui/Field'
import { RadioOption } from '../components/ui/RadioOption'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal } from '../lib/format'
import { STATUS_TONE } from './Ringkasan'

export function MigrasiPage() {
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const { data: migrations, loading } = useAsync(() => api.listMigrations(), [api], version)
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  if (loading || !migrations) return <PageSkeleton />
  const close = () => { setOpen(false); setUrl(''); setError('') }
  const submit = () => {
    if (!url.trim()) { setError('Isi alamat website lama dulu.'); return }
    void api.createMigration(url.trim())
    close()
    toast.show('Permintaan migrasi dikirim')
  }
  return (
    <>
      <PageHeader title="Migrasi hosting" description="Pindahkan website dari hosting lain ke Jagoan Hosting. Tim kami yang memindahkan, tanpa biaya." actions={<Button variant="primary" onClick={() => setOpen(true)}><ArrowRightLeft size={16} aria-hidden="true" />Minta migrasi</Button>} />
      <Card className="grid gap-4 p-2 md:grid-cols-2">
        <IllustrationWell kind="hosting" />
        <ol className="m-0 flex list-none flex-col justify-center gap-3 p-4">
          {['Kamu kirim alamat website lama dan akses ke hosting lama.', 'Tim kami menyalin file dan database ke server baru.', 'Kamu cek hasilnya, lalu arahkan domain ke Jagoan Hosting.'].map((t, i) => (
            <li key={t} className="flex items-start gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-pill bg-surface text-caption-strong font-bold tabular-nums">{i + 1}</span><span>{t}</span></li>
          ))}
        </ol>
      </Card>
      <h2 className="mb-3 mt-6 text-title font-semibold">Permintaan migrasi</h2>
      {migrations.length === 0 ? <p className="rounded-xl border border-line bg-surface px-6 py-8 text-center text-ink-muted">Belum ada permintaan migrasi.</p> : (
        <DataList<MigrationItem> rows={migrations} label="Permintaan migrasi"
          columns={[
            { header: 'Website lama', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.url}</span> },
            { header: 'Status', cell: (r) => <Badge tone={r.status === 'selesai' ? 'ok' : r.status === 'diproses' ? 'info' : 'warn'} dot>{{ diterima: 'Diterima', diproses: 'Diproses', selesai: 'Selesai' }[r.status]}</Badge> },
            { header: 'Dikirim', cell: (r) => <span className="tabular-nums">{formatTanggal(r.createdAt)}</span> },
          ]} />
      )}
      <Dialog open={open} title="Minta migrasi" description="Setelah dikirim, tim kami menghubungimu lewat tiket untuk akses yang diperlukan." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="primary" onClick={submit}>Kirim permintaan</Button></>}>
        <Field id="mig-url" label="Alamat website lama" error={error} hint="Contoh: tokolama.com">
          <TextInput id="mig-url" value={url} invalid={!!error} onChange={(e) => { setUrl(e.target.value); setError('') }} />
        </Field>
      </Dialog>
    </>
  )
}

const DURATIONS = [
  { id: 12, title: '1 tahun', hint: 'Tagihan sekali setahun' },
  { id: 24, title: '2 tahun', hint: 'Hemat 5%' },
  { id: 36, title: '3 tahun', hint: 'Hemat 10%' },
]

export function PerpanjangPage() {
  const api = useApi()
  const toast = useToast()
  const { data, loading } = useAsync(() => api.listHostings(), [api])
  const [params] = useSearchParams()
  const [target, setTarget] = useState<HostingSummary | null>(null)
  const [months, setMonths] = useState(12)
  const preset = params.get('hosting')
  useEffect(() => { if (data && preset) setTarget(data.find((h) => h.id === preset) ?? null) }, [data, preset])
  if (loading || !data) return <PageSkeleton />
  const close = () => { setTarget(null); setMonths(12) }
  return (
    <>
      <PageHeader title="Perpanjang hosting" description="Pilih hosting yang ingin kamu perpanjang. Masa aktif baru dihitung dari tanggal berakhir sekarang." />
      <Card>
        {data.map((h) => (
          <div key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 row-line px-5 py-3.5">
            <span className="min-w-48 flex-1"><b className="block truncate font-semibold">{h.domain}</b><span className="text-caption text-ink-muted">Paket {h.plan} · {formatRupiah(h.priceMonthly)}/bln</span></span>
            <Badge tone={STATUS_TONE[h.status]} dot>{h.statusLabel}</Badge>
            <span className="w-36 text-caption text-ink-muted tabular-nums">{h.dueDate ? `Berakhir ${formatTanggal(h.dueDate)}` : 'Belum aktif'}</span>
            <Button variant="secondary" size="sm" aria-label={`Perpanjang ${h.domain}`} onClick={() => setTarget(h)}>Perpanjang</Button>
          </div>
        ))}
      </Card>
      <Dialog open={!!target} title={target ? `Perpanjang ${target.domain}` : ''} description="Pilih lama perpanjangan." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="primary" onClick={async () => { if (target) await api.renewHosting(target.id, months); toast.show(`Perpanjangan ${target?.domain} dibuat. Selesaikan pembayaran di Tagihan.`); close() }}>Lanjut perpanjang</Button></>}>
        <div role="radiogroup" aria-label="Lama perpanjangan" className="flex flex-col gap-2">
          {DURATIONS.map((d) => (
            <RadioOption key={d.id} checked={months === d.id} onSelect={() => setMonths(d.id)} title={d.title} hint={d.hint}
              right={target && <span className="font-semibold tabular-nums">{formatRupiah(target.priceMonthly * d.id)}</span>} />
          ))}
        </div>
      </Dialog>
    </>
  )
}
