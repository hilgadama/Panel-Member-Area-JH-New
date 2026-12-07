import { ArrowUpCircle, Check, Copy, TriangleAlert } from 'lucide-react'
import { cn } from '../components/ui/cn'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { TODAY } from '../api/fixtures'
import type { Usage } from '../api/types'
import { Badge } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import { InfoTip } from '../components/ui/InfoTip'
import { HostingHeaderSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal, selisihHari } from '../lib/format'
import { UpgradeDialog } from './HostingMenu'
import { STATUS_TONE } from './Ringkasan'

const fmt = (n: number) => String(n).replace('.', ',')

const R = 41
const C = 2 * Math.PI * R

/** Cincin pemakaian di kiri, keterangan di kanan. Bagian oranye = terpakai, abu-abu = sisa; hover tiap bagian menebalkannya dan mengganti angka di tengah. */
function Ring({ u }: { u: Usage }) {
  const [ready, setReady] = useState(false)
  const [focus, setFocus] = useState<'used' | 'free'>('used')
  const [hover, setHover] = useState(false)
  useEffect(() => { const t = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(t) }, [])
  const pct = Math.min(100, Math.round((u.used / u.total) * 100))
  const free = Math.max(0, Math.round((u.total - u.used) * 10) / 10)
  const usedLen = ready ? C * (pct / 100) : 0
  const on = (part: 'used' | 'free') => ({ onMouseEnter: () => { setFocus(part); setHover(true) }, onMouseLeave: () => { setFocus('used'); setHover(false) } })
  const width = (part: 'used' | 'free') => (hover && focus === part ? 18 : 14)
  const arc = 'transition-all duration-300 ease-out motion-reduce:transition-none [pointer-events:stroke] cursor-default'
  return (
    <div role="img" aria-label={`${u.label}: ${pct}% terpakai, ${fmt(u.used)} dari ${fmt(u.total)} ${u.unit}, sisa ${fmt(free)} ${u.unit}`} className="flex items-center gap-3 @5xl:gap-5">
      <div className="relative aspect-square w-[46%] min-w-28 max-w-40 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90 overflow-visible" aria-hidden="true">
          {/* Sisa: mulai tepat setelah bagian terpakai */}
          <circle cx="50" cy="50" r={R} fill="none" strokeWidth={width('free')} strokeDasharray={`${C - usedLen} ${C}`} strokeDashoffset={-usedLen}
            className={cn(arc, hover && focus === 'free' ? 'stroke-line-strong' : 'stroke-hover')} {...on('free')} />
          <circle cx="50" cy="50" r={R} fill="none" strokeWidth={width('used')} strokeDasharray={`${usedLen} ${C}`}
            className={cn(arc, 'stroke-brand-500 duration-1000', hover && focus === 'free' && 'opacity-40')} {...on('used')} />
        </svg>
        <span key={focus} className="fade-up pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <b className="text-heading font-bold leading-none tabular-nums @5xl:text-title">{focus === 'used' ? pct : 100 - pct}%</b>
          <span className="mt-1 text-caption text-ink-muted">{focus === 'used' ? 'terpakai' : 'tersisa'}</span>
        </span>
      </div>
      <div className="min-w-0">
        <p className="whitespace-nowrap"><b className="font-semibold">{u.label}</b><span className="text-caption text-ink-muted"> · {fmt(u.total)} {u.unit}</span></p>
        <span className="mt-1 block whitespace-nowrap text-caption tabular-nums text-ink-secondary"><span aria-hidden="true" className="mr-1.5 inline-block size-2 rounded-pill bg-brand-500" />{fmt(u.used)} {u.unit} terpakai</span>
        <span className="block whitespace-nowrap text-caption tabular-nums text-ink-muted"><span aria-hidden="true" className="mr-1.5 inline-block size-2 rounded-pill bg-line-strong" />{fmt(free)} {u.unit} tersisa</span>
      </div>
    </div>
  )
}

/** Baris label dan nilai; garis pemisah tidak menyentuh tepi kartu. `tip` menambahkan ikon penjelasan, `bar` bilah pemakaian kecil. */
function Row({ label, value, copy, tip, bar, valueClass }: { label: string; value: string; copy?: boolean; tip?: string; bar?: number; valueClass?: string }) {
  const toast = useToast()
  const [done, setDone] = useState(false)
  return (
    <div className="row-line flex min-h-12 items-center gap-3 px-5">
      <span className="flex flex-1 items-center gap-1.5 text-ink-muted">{label}{tip && <InfoTip term={label}>{tip}</InfoTip>}</span>
      {bar !== undefined && <span className="hidden w-32 sm:block"><ProgressBar value={bar} label={`Pemakaian ${label}`} /></span>}
      <b className={cn('font-bold tabular-nums', valueClass)}>{value}</b>
      {copy && (
        <button type="button" aria-label={`Salin ${label}`} onClick={() => { void navigator.clipboard?.writeText(value); setDone(true); toast.show(`${label} disalin`); setTimeout(() => setDone(false), 1500) }}
          className="-mr-2 grid size-8 shrink-0 cursor-pointer place-items-center rounded-xs border-0 bg-transparent text-ink-muted transition-colors hover:bg-hover hover:text-ink motion-reduce:transition-none">
          {done ? <Check size={15} aria-hidden="true" className="text-success" /> : <Copy size={15} aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}

export function HostingRingkasan() {
  const id = useParams().id ?? ''
  const api = useApi()
  const navigate = useNavigate()
  const { data: h } = useAsync(() => api.getHosting(id), [api, id])
  const [upgrade, setUpgrade] = useState(false)
  if (!h) return <HostingHeaderSkeleton />
  const sisa = h.dueDate ? selisihHari(h.dueDate, TODAY) : null
  const hot = h.usage.find((u) => u.used / u.total >= 0.85)
  const name = h.serviceName ?? 'Web Hosting'
  const canUpgrade = h.status === 'aktif'
  return (
    <div className="flex flex-col gap-4">
      <div className="mb-2 min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-display-mobile font-bold tracking-tight md:text-page">{name}</h1>
          <Badge tone={STATUS_TONE[h.status]} dot>{h.statusLabel}</Badge>
        </div>
        <p className="mt-1 text-ink-muted">Hosting {h.plan}</p>
      </div>
      {hot && (
        <Banner tone="brand" icon={<TriangleAlert size={20} aria-hidden="true" className="shrink-0" />} title={`${hot.label === 'Storage' ? 'Penyimpanan' : hot.label} hampir penuh`}
          actions={canUpgrade ? <Button size="sm" onClick={() => setUpgrade(true)}>Upgrade paket</Button> : undefined}>
          Sisa {fmt(+(hot.total - hot.used).toFixed(1))} {hot.unit}. Upgrade paket atau hapus file yang tidak terpakai supaya upload tidak gagal.
        </Banner>
      )}

      <Card aria-labelledby="pakai-h" className="fade-up">
        <CardHeader id="pakai-h" title="Pemakaian resource" description="CPU, RAM, dan penyimpanan yang terpakai sekarang." />
        <div className="@container border-t border-line px-5 py-6"><div className="grid gap-6 @2xl:grid-cols-3 @2xl:gap-4">{h.usage.map((u) => <Ring key={u.label} u={u} />)}</div></div>
        <div className="border-t border-line">
          <Row label="Jumlah file" value="182.400 dari 600.000" bar={30.4} tip="Banyaknya file dan folder di hosting ini (disebut inode). Kalau batasnya penuh, kamu tidak bisa menambah file baru walau ruang penyimpanan masih ada." />
          <Row label="Trafik bulan ini" value="38 GB" tip="Total data yang dikirim ke pengunjung websitemu sejak awal bulan (disebut bandwidth). Paket ini tanpa batas trafik." />
          <Row label="Proses berjalan" value="12 dari 120" bar={10} tip="Banyaknya proses yang sedang dijalankan website dan aplikasimu. Batasnya melindungi server dari beban berlebih." />
          <Row label="Pengunjung dilayani sekaligus" value="4 dari 60" bar={6.7} tip="Banyaknya permintaan halaman PHP yang diproses bersamaan (disebut PHP worker). Kalau penuh, pengunjung berikutnya menunggu giliran." />
        </div>
      </Card>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card aria-labelledby="paket-h" className="fade-up" style={{ animationDelay: '70ms' }}>
          <CardHeader id="paket-h" title={`Paket ${h.plan}`} description={`${formatRupiah(h.priceMonthly)} per bulan`} />
          <div className="border-t border-line">
            <Row label="Berlaku sampai" value={h.dueDate ? formatTanggal(h.dueDate) : 'Belum aktif'} />
            {sisa !== null && <Row label="Masa aktif tersisa" value={`${sisa} hari`} valueClass={sisa <= 3 ? 'text-critical' : sisa <= 7 ? 'text-warning' : undefined} />}
            <Row label="Penyimpanan" value="50 GB NVMe" />
            <Row label="RAM" value="2 GB" />
            <Row label="CPU" value="2 core" />
            <Row label="Website" value="Tanpa batas" />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-line p-5">
            <Button variant="primary" className="btn-shine" onClick={() => navigate(`/hosting/perpanjang?hosting=${h.id}`)}>Perpanjang</Button>
            {canUpgrade && <Button variant="secondary" onClick={() => setUpgrade(true)}><ArrowUpCircle size={16} aria-hidden="true" />Upgrade paket</Button>}
          </div>
        </Card>
        <Card aria-labelledby="server-h" className="fade-up" style={{ animationDelay: '140ms' }}>
          <CardHeader id="server-h" title="Server" description="Alamat server untuk menghubungkan domain." />
          <div className="border-t border-line">
            <Row label="Server" value="panel-01.xcube.id" copy />
            <Row label="Alamat IP" value="103.150.197.24" copy tip="Alamat server hostingmu di internet. Dipakai saat mengarahkan domain lewat A record." />
            <Row label="Nameserver" value="ns1.jagoanhosting.com" copy tip="Penunjuk yang mengatur ke mana domainmu mengarah. Isi di pengaturan domain bila domainmu dibeli di tempat lain." />
            <Row label="Lokasi" value="Jakarta" />
          </div>
        </Card>
      </div>
      <UpgradeDialog open={upgrade} hosting={h} name={name} onClose={() => setUpgrade(false)} />
    </div>
  )
}
