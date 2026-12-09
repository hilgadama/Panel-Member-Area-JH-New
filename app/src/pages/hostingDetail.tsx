// Menu "Detail Hosting": Informasi Paket (paket, masa aktif, ubah paket, server) dan Pemakaian Resource (grafik per resource dengan filter waktu).
import { ArrowUpDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { TODAY } from '../api/fixtures'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select } from '../components/ui/Field'
import { InfoTip } from '../components/ui/InfoTip'
import { HostingHeaderSkeleton } from '../components/ui/Skeleton'
import { Switch } from '../components/ui/Switch'
import { SegmentedTabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { cn } from '../components/ui/cn'
import { formatRupiah, formatTanggal, selisihHari } from '../lib/format'
import { UpgradeDialog } from './HostingMenu'
import { STATUS_TONE } from './Ringkasan'
import { EditButton, LOKASI_LABEL, Ring, Row, fmt, server, type Lokasi } from './hostingOverview'

function useHosting() {
  const id = useParams().id ?? ''
  const api = useApi()
  const { version } = useApiContext()
  return useAsync(() => api.getHosting(id), [api, id], version).data
}

export function HostingInfoPaket({ embedded = false }: { embedded?: boolean } = {}) {
  const h = useHosting()
  const navigate = useNavigate()
  const toast = useToast()
  const [ubah, setUbah] = useState(false)
  const [autoRenew, setAutoRenew] = useState(true)
  const [pindah, setPindah] = useState(false)
  const [lokasi, setLokasi] = useState<Lokasi>('jkt')
  const [draft, setDraft] = useState<Lokasi>('jkt')
  if (!h) return <HostingHeaderSkeleton />
  const sisa = h.dueDate ? selisihHari(h.dueDate, TODAY) : null
  const name = h.serviceName ?? 'Web Hosting'
  const aktif = h.status === 'aktif'
  return (
    <>
      {!embedded && <PageHeader title="Informasi Paket" description="Paket, masa aktif, dan server hosting ini. Perpanjang atau ganti paket dari sini." />}
      <div className="@container">
        <div className="grid items-start gap-4 @4xl:grid-cols-2">
          <Card aria-labelledby="paket-h" className="fade-up">
            <CardHeader id="paket-h" title="Detail Paket Hosting" />
            <div className="border-t border-line">
              <Row label="Nama paket" value={`Hosting ${h.plan}`} />
              <Row label="Status" value="" action={<Badge tone={STATUS_TONE[h.status]} dot>{h.statusLabel}</Badge>} />
              <Row label="Domain utama" value={h.domain} />
              <Row label="Harga" value={`${formatRupiah(h.priceMonthly)}/bulan`} />
              <Row label="Siklus tagihan" value="Bulanan" />
              <Row label="Dibuat pada" value="18 Des 2025" />
              <Row label="Berlaku sampai" value={h.dueDate ? formatTanggal(h.dueDate) : 'Belum aktif'}
                sub={sisa !== null && <span className={sisa <= 3 ? 'text-critical' : sisa <= 7 ? 'text-warning' : 'text-ink-muted'}>{sisa > 0 ? `${sisa} hari lagi` : sisa === 0 ? 'Berakhir hari ini' : `Lewat ${-sisa} hari`}</span>} />
              <Row label="Perpanjang otomatis" tip="Tagihan perpanjangan dibayar otomatis dari saldo atau kartu tersimpan 7 hari sebelum masa aktif habis." value=""
                action={<Switch checked={autoRenew} onChange={(v) => { setAutoRenew(v); toast.show(v ? 'Perpanjang otomatis diaktifkan' : 'Perpanjang otomatis dimatikan') }} label="Perpanjang otomatis" />} />
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line p-5">
              <Button variant="primary" className="btn-shine" onClick={() => navigate(`/hosting/perpanjang?hosting=${h.id}`)}>Perpanjang</Button>
              {aktif && <Button variant="secondary" onClick={() => setUbah(true)}><ArrowUpDown size={16} aria-hidden="true" />Upgrade / Downgrade</Button>}
            </div>
          </Card>
          <div className="flex flex-col gap-4">
            <Card aria-labelledby="server-h" className="fade-up" style={{ animationDelay: '70ms' }}>
              <div className="flex items-center gap-1.5 px-5 py-4">
                <h2 id="server-h" className="text-title font-semibold">Server</h2>
                <InfoTip term="Server">Alamat dan lokasi server hosting ini. Dipakai untuk menghubungkan domain, login FTP, SSH, dan email.</InfoTip>
              </div>
              <div className="border-t border-line">
                <Row label="Nama server" value={server.name} />
                <Row label="Lokasi server" value={LOKASI_LABEL[lokasi]} action={<EditButton label="Ubah lokasi server" onClick={() => { setDraft(lokasi); setPindah(true) }} />} />
                <Row label="Alamat IP" value="103.150.197.24" copy tip="Alamat server hostingmu di internet. Dipakai saat mengarahkan domain lewat A record." />
                <Row label="Nameserver" value={'ns1.jagoanhosting.com\nns2.jagoanhosting.com'} copy tip="Penunjuk yang mengatur ke mana domainmu mengarah. Isi di pengaturan domain bila domainmu dibeli di tempat lain." />
              </div>
            </Card>
            <Card aria-labelledby="spek-h" className="fade-up" style={{ animationDelay: '140ms' }}>
              <CardHeader id="spek-h" title="Yang Termasuk di Paket" />
              <div className="border-t border-line">
                {h.usage.map((u) => <Row key={u.label} label={u.label} value={`${fmt(u.total)} ${u.unit}${u.label === 'Storage' ? ' NVMe' : ''}`} />)}
                <Row label="Bandwidth" value="Unlimited" />
                <Row label="Website dan database" value="Tanpa batas" />
                <Row label="Akun email" value="Tanpa batas" />
                <Row label="SSL" value="Gratis untuk semua domain" />
                <Row label="Backup" value="Harian, disimpan 7 hari" />
              </div>
            </Card>
          </div>
        </div>
      </div>
      <Dialog open={pindah} title="Ubah lokasi server" description="Semua website, database, dan email di hosting ini ikut dipindahkan. Website bisa tidak bisa diakses sebentar saat proses pindah." onClose={() => setPindah(false)}
        footer={<><Button variant="ghost" onClick={() => setPindah(false)}>Batal</Button><Button variant="primary" disabled={draft === lokasi} onClick={() => { setLokasi(draft); setPindah(false); toast.show(`Permintaan pindah ke ${LOKASI_LABEL[draft]} dikirim`) }}>Pindahkan</Button></>}>
        <div className="pb-1"><Field id="lokasi-server" label="Lokasi baru"><Select id="lokasi-server" value={draft} onChange={(e) => setDraft(e.target.value as Lokasi)}>{(Object.keys(LOKASI_LABEL) as Lokasi[]).map((k) => <option key={k} value={k}>{LOKASI_LABEL[k]}</option>)}</Select></Field></div>
      </Dialog>
      {ubah && <UpgradeDialog open mode="change" hosting={h} name={name} onClose={() => setUbah(false)} />}
    </>
  )
}

type Range = '24j' | '7h' | '30h'
const RANGES: { id: Range; label: string; points: number; hours: number }[] = [
  { id: '24j', label: '24 Jam', points: 24, hours: 1 },
  { id: '7h', label: '7 Hari', points: 28, hours: 6 },
  { id: '30h', label: '30 Hari', points: 30, hours: 24 },
]

/** Resource yang dipantau. CPU, RAM, Storage tampil sebagai donat; lainnya grafik garis.
 *  `limit` null = tanpa batas; `grow` = cenderung naik terus (penyimpanan, inode); `flat` = stabil di nilai sekarang. */
type Metric = { label: string; now: number; limit: number | null; unit: string; tip: string; grow?: boolean; flat?: boolean; short?: (n: number) => string }
const whole = (n: number) => fmt(Math.round(n))
const kilo = (n: number) => (n >= 1000 ? `${fmt(Math.round(n / 100) / 10)}k` : fmt(Math.round(n)))
const METRICS: Metric[] = [
  { label: 'CPU', now: 0.3, limit: 2, unit: 'Core', tip: 'Tenaga prosesor yang dipakai website dan aplikasi di hosting ini.' },
  { label: 'RAM', now: 0.8, limit: 2, unit: 'GB', tip: 'Memori yang dipakai proses yang sedang berjalan.' },
  { label: 'Storage', now: 4.5, limit: 5, unit: 'GB', grow: true, tip: 'Ruang disk untuk file, database, dan email.' },
  { label: 'Inode', now: 182400, limit: 600000, unit: '', grow: true, short: kilo, tip: 'Jumlah file dan folder di hosting ini. Kalau penuh, kamu tidak bisa menambah file baru walau ruang penyimpanan masih ada.' },
  { label: 'Entry Process (EP)', now: 8, limit: 40, unit: '', short: whole, tip: 'Jumlah koneksi ke skrip websitemu (PHP, CGI) yang terbuka bersamaan. Kalau penuh, pengunjung bisa melihat galat 508.' },
  { label: 'PHP Worker', now: 4, limit: 60, unit: '', short: whole, tip: 'Jumlah permintaan PHP yang diproses bersamaan. Kalau penuh, pengunjung berikutnya menunggu giliran.' },
  { label: 'NPROC', now: 12, flat: true, limit: 120, unit: '', short: whole, tip: 'Jumlah proses yang berjalan di akun hosting ini, termasuk cron, SSH, dan aplikasi Node.js.' },
  { label: 'I/O', now: 0, limit: 10, unit: 'MB/s', tip: 'Kecepatan baca dan tulis disk. Kalau mentok, website terasa lambat saat memuat file atau database.' },
  { label: 'IOPS', now: 0, limit: 2048, unit: '', short: kilo, tip: 'Jumlah operasi baca dan tulis disk per detik.' },
  { label: 'Bandwidth', now: 1.4, limit: null, unit: 'GB', tip: 'Data yang dikirim ke pengunjung per periode. Paket ini tanpa batas bandwidth.' },
]

/** Data contoh yang stabil (tidak berubah tiap render): acak terkunci dari nama resource dan rentang waktu, berakhir di nilai sekarang. */
function series(m: Metric, r: (typeof RANGES)[number]): number[] {
  let seed = [...`${m.label}${r.id}`].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }
  const out: number[] = []
  for (let i = 0; i < r.points; i++) {
    const t = i / (r.points - 1)
    const v = m.flat || m.now === 0
      ? m.now
      : m.grow
      ? m.now * (0.88 + 0.12 * t) * (1 + (rand() - 0.5) * 0.01)
      : m.now * (0.6 + 0.55 * rand() + 0.3 * Math.sin((i * r.hours * Math.PI) / 12))
    out.push(Math.max(0, m.limit ? Math.min(m.limit, v) : v))
  }
  out[out.length - 1] = m.now
  return out
}

/** Label sumbu waktu: hari dibulatkan supaya rapi; keterangan saat hover memakai agoLabel yang lebih teliti. */
const axisLabel = (hours: number) => (hours < 24 ? agoLabel(hours) : `${Math.round(hours / 24)} hari lalu`)
const agoLabel = (hours: number) => (hours === 0 ? 'Sekarang' : hours < 24 ? `${hours} jam lalu` : `${fmt(Math.round((hours / 24) * 10) / 10)} hari lalu`)

const showOf = (m: Metric) => m.short ?? ((n: number) => fmt(Math.round(n * 10) / 10))
const stats = (data: number[]) => ({ peak: Math.max(...data), avg: data.reduce((a, b) => a + b, 0) / data.length, peakAt: data.indexOf(Math.max(...data)) })

/** Keterangan garis di grafik: garis penuh oranye tua = puncak, garis putus abu = rata-rata. */
function Legend({ peak, avg }: { peak: string; avg: string }) {
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption tabular-nums">
      <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-0.5 w-4 rounded-pill bg-brand-700" /><span className="text-ink-muted">Puncak</span><b className="font-bold">{peak}</b></span>
      <span className="flex items-center gap-1.5"><span aria-hidden="true" className="w-4 border-t-2 border-dashed border-ink-muted" /><span className="text-ink-muted">Rata-rata</span><b className="font-bold">{avg}</b></span>
    </span>
  )
}

/** Grafik garis satu resource dengan garis puncak dan rata-rata yang diberi label, titik puncak, dan keterangan saat kursor bergerak. */
function UsageChart({ m, range }: { m: Metric; range: (typeof RANGES)[number] }) {
  const data = useMemo(() => series(m, range), [m, range])
  const [at, setAt] = useState<number | null>(null)
  const show = showOf(m)
  const unit = m.unit ? ` ${m.unit}` : ''
  const { peak, avg, peakAt } = stats(data)
  const lo = m.grow ? Math.min(...data) * 0.97 : 0 // resource yang terus naik diperbesar supaya kenaikannya terlihat
  const top = (peak - lo) * 1.3 + lo || 1
  const W = 300
  const H = 100
  const n = data.length
  const x = (i: number) => (i / (n - 1)) * W
  const y = (v: number) => H - ((v - lo) / (top - lo)) * H
  const pctX = (i: number) => (x(i) / W) * 100
  const line = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const still = peak === Math.min(...data) // tidak ada naik-turun: titik puncak tidak berarti
  const near = m.limit !== null && peak / m.limit >= 0.85
  const hoursAgo = (i: number) => (n - 1 - i) * range.hours
  const hid = `m-${m.label.replace(/[^A-Za-z0-9]+/g, '-')}`
  return (
    <Card aria-labelledby={hid} className="fade-up">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 px-5 pt-4">
        <div className="flex items-center gap-1.5">
          <h2 id={hid} className="font-semibold">{m.label}</h2>
          <InfoTip term={m.label}>{m.tip}</InfoTip>
          {near && <Badge tone="warn">Hampir penuh</Badge>}
        </div>
        <p className="tabular-nums"><b className="text-title font-bold">{show(m.now)}</b><span className="text-ink-muted"> / {m.limit === null ? 'Unlimited' : show(m.limit)}{unit}</span></p>
      </div>
      <div className="px-5 pt-1"><Legend peak={`${show(peak)}${unit}`} avg={`${show(avg)}${unit}`} /></div>
      <div className="relative mx-5 mb-2 mt-4 h-32"
        onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); const t = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)); setAt(Math.round(t * (n - 1))) }}
        onMouseLeave={() => setAt(null)}>
        <div className="relative size-full">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="size-full overflow-visible" role="img"
            aria-label={`${m.label} ${range.label.toLowerCase()} terakhir: puncak ${show(peak)}${unit}, rata-rata ${show(avg)}${unit}, sekarang ${show(m.now)}${unit}`}>
            <line x1="0" x2={W} y1={H} y2={H} className="stroke-line" vectorEffect="non-scaling-stroke" />
            <path d={`${line} L${W},${H} L0,${H} Z`} className="fill-brand-500/12" />
            <path d={line} fill="none" className="stroke-brand-500" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <line x1="0" x2={W} y1={y(avg)} y2={y(avg)} className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
            <line x1="0" x2={W} y1={y(peak)} y2={y(peak)} className="stroke-brand-700" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            {at !== null && <line x1={x(at)} x2={x(at)} y1="0" y2={H} className="stroke-line-strong" vectorEffect="non-scaling-stroke" />}
          </svg>
          {!still && <span aria-hidden="true" className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-surface bg-brand-700" style={{ left: `${pctX(peakAt)}%`, top: `${(y(peak) / H) * 100}%` }} />}
          {peak === 0 && <span className="pointer-events-none absolute inset-0 grid place-items-center text-caption text-ink-muted">Belum ada pemakaian di rentang waktu ini</span>}
          {at !== null && <span aria-hidden="true" className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-surface bg-brand-500 shadow-item" style={{ left: `${pctX(at)}%`, top: `${(y(data[at]) / H) * 100}%` }} />}
          {at !== null && (
            <span className={cn('pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-sm bg-ink px-2 py-1 text-caption text-surface', at > n / 2 && '-translate-x-full')} style={{ left: `${pctX(at)}%` }}>
              <b className="tabular-nums">{show(data[at])}{unit}</b> · {agoLabel(hoursAgo(at))}
            </span>
          )}
        </div>
      </div>
      <div className="flex justify-between px-5 pb-4 text-caption text-ink-muted">
        <span>{axisLabel(hoursAgo(0))}</span><span>{axisLabel(hoursAgo(Math.floor((n - 1) / 2)))}</span><span>Sekarang</span>
      </div>
    </Card>
  )
}

const MAIN = ['CPU', 'RAM', 'Storage']

export function HostingResource({ embedded = false }: { embedded?: boolean } = {}) {
  const h = useHosting()
  const [range, setRange] = useState<Range>('24j')
  if (!h) return <HostingHeaderSkeleton />
  const r = RANGES.find((x) => x.id === range)!
  const rentang = <SegmentedTabs label="Rentang waktu" tabs={RANGES.map(({ id, label }) => ({ id, label }))} value={range} onChange={(v) => setRange(v as Range)} />
  return (
    <div className="flex flex-col gap-4">
      {embedded
        ? <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-ink-muted">Riwayat pemakaian tiap resource dibanding batas paket.</p>{rentang}</div>
        : <PageHeader title="Pemakaian Resource" description="Riwayat pemakaian tiap resource dibanding batas paket. Arahkan kursor ke grafik untuk melihat angka di waktu tertentu." actions={rentang} />}
      <div key={range} className="flex flex-col gap-4">
        <Card aria-labelledby="utama-h" className="fade-up">
          <CardHeader id="utama-h" title="CPU, RAM, dan Storage" description="Pemakaian sekarang dibanding batas paket." />
          <div className="@container border-t border-line px-5 py-6">
            <div className="grid gap-6 @2xl:grid-cols-3 @2xl:gap-4">
              {h.usage.map((u) => <Ring key={u.label} u={u} />)}
            </div>
          </div>
        </Card>
        <div className="@container">
          <div className="grid gap-4 @3xl:grid-cols-2">
            {METRICS.filter((m) => !MAIN.includes(m.label)).map((m) => <UsageChart key={m.label} m={m} range={r} />)}
          </div>
        </div>
      </div>
    </div>
  )
}
