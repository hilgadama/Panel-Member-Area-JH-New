import { ArrowUpCircle, Check, Clock, Copy, Pencil, TriangleAlert } from 'lucide-react'
import { cn } from '../components/ui/cn'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { TODAY } from '../api/fixtures'
import type { Usage } from '../api/types'
import { Badge } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { Card, CardHeader } from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import { InfoTip } from '../components/ui/InfoTip'
import { HostingHeaderSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal, selisihHari } from '../lib/format'
import { UpgradeDialog } from './HostingMenu'
import { STATUS_TONE } from './Ringkasan'

const fmt = (n: number) => String(n).replace('.', ',')

const R = 42 // jari-jari pita donat
const C = 2 * Math.PI * R
const RE = 51.5 // jari-jari garis tepi gelap di luar bagian terpakai
const CE = 2 * Math.PI * RE
const GAP = 1.6 // celah tipis di antara bagian terpakai dan sisa
const SHADOW = { filter: 'drop-shadow(0 4px 10px rgb(31 29 27 / 0.10))' }

/** Donat pemakaian bergaya timbul: piringan bergaris tepi, pita oranye (terpakai) dengan tepi lebih gelap, pita abu (sisa), dan lingkaran tengah yang terangkat.
 *  Hover bagian mana pun membesarkannya sedikit dan mengganti angka di tengah. Keterangan di kanan ikut menyorot baris yang sesuai. */
function Ring({ u }: { u: Usage }) {
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState<'used' | 'free' | null>(null)
  useEffect(() => { const t = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(t) }, [])
  const pct = Math.min(100, Math.round((u.used / u.total) * 100))
  const free = Math.max(0, Math.round((u.total - u.used) * 10) / 10)
  const full = pct >= 85
  const p = ready ? pct / 100 : 0
  const gap = pct > 0 && pct < 100 ? GAP : 0
  const usedLen = Math.max(0, C * p - gap)
  const freeLen = Math.max(0, C * (1 - p) - gap)
  const focus = hover ?? 'used'
  const on = (part: 'used' | 'free') => ({ onMouseEnter: () => setHover(part), onMouseLeave: () => setHover(null) })
  const zoom = (part: 'used' | 'free') => ({ transformOrigin: '60px 60px', transform: hover === part ? 'scale(1.07)' : 'scale(1)' })
  const move = 'transition-[transform,opacity,stroke-dasharray,stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none'
  return (
    <div role="img" aria-label={`${u.label}: ${pct}% terpakai, ${fmt(u.used)} dari ${fmt(u.total)} ${u.unit}, sisa ${fmt(free)} ${u.unit}`} className="flex flex-col gap-3">
      <p className="font-semibold">{u.label}</p>
      <div className="flex items-center gap-4 @5xl:gap-5">
      <div className="relative aspect-square w-[46%] min-w-28 max-w-40 shrink-0">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90 overflow-visible" aria-hidden="true">
          {/* Piringan dasar dengan garis tepi dan bayangan lembut */}
          <circle cx="60" cy="60" r="58" className="fill-surface stroke-line" strokeWidth="1" style={SHADOW} />
          {/* Sisa (abu) */}
          <g style={zoom('free')} className={cn(move, hover === 'used' && 'opacity-50')} {...on('free')}>
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="16" strokeDasharray={`${freeLen} ${C}`} strokeDashoffset={-(C * p + gap / 2)}
              className={cn(move, '[pointer-events:stroke] cursor-default', hover === 'free' ? 'stroke-line-2' : 'stroke-hover')} />
          </g>
          {/* Terpakai (oranye) dengan tepi luar lebih gelap */}
          <g style={zoom('used')} className={cn(move, hover === 'free' && 'opacity-50')} {...on('used')}>
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="16" strokeDasharray={`${usedLen} ${C}`} strokeDashoffset={-gap / 2}
              className={cn(move, 'stroke-brand-500 duration-1000 [pointer-events:stroke] cursor-default')} />
            <circle cx="60" cy="60" r={RE} fill="none" strokeWidth="3" strokeDasharray={`${Math.max(0, CE * p - gap)} ${CE}`} strokeDashoffset={-gap / 2}
              className={cn(move, 'stroke-brand-600 duration-1000')} />
          </g>
          {/* Lingkaran tengah yang terangkat */}
          <circle cx="60" cy="60" r="32" className="pointer-events-none fill-surface stroke-line" strokeWidth="1" style={SHADOW} />
        </svg>
        <span key={focus} className="fade-up pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <b className="text-heading font-bold leading-none tabular-nums @5xl:text-title">{focus === 'used' ? pct : 100 - pct}%</b>
          <span className="mt-1 text-caption text-ink-muted">{focus === 'used' ? 'terpakai' : 'tersisa'}</span>
        </span>
      </div>
      <div className="min-w-0">
        <p className="whitespace-nowrap tabular-nums">
          <b className={cn('text-title font-bold transition-colors duration-200 motion-reduce:transition-none', hover === 'used' && 'text-brand-600')}>{fmt(u.used)} {u.unit}</b>
        </p>
        <p className="whitespace-nowrap text-caption tabular-nums text-ink-muted">dari {fmt(u.total)} {u.unit}</p>
        <p className={cn('whitespace-nowrap text-caption tabular-nums transition-colors duration-200 motion-reduce:transition-none', hover === 'free' ? 'font-semibold text-brand-600' : full ? 'font-semibold text-warning' : 'text-ink-muted')}>
          Sisa {fmt(free)} {u.unit}{full && <span className="sr-only">, hampir penuh</span>}
        </p>
      </div>
      </div>
    </div>
  )
}

/** Baris label dan nilai; garis pemisah tidak menyentuh tepi kartu. `tip` menambahkan ikon penjelasan, `bar` bilah pemakaian kecil. */
function Row({ label, value, sub, copy, tip, bar, valueClass, action }: { label: string; value: string; sub?: ReactNode; copy?: boolean; tip?: string; bar?: number; valueClass?: string; action?: ReactNode }) {
  const toast = useToast()
  const [done, setDone] = useState(false)
  return (
    <div className="row-line flex min-h-12 items-center gap-3 px-5 py-2">
      <span className="flex flex-1 items-center gap-1.5 text-ink-muted">{label}{tip && <InfoTip term={label}>{tip}</InfoTip>}</span>
      {bar !== undefined && <span className="hidden w-32 sm:block"><ProgressBar value={bar} label={`Pemakaian ${label}`} /></span>}
      <b className={cn('text-right font-bold tabular-nums', bar !== undefined && 'sm:min-w-36', valueClass)}>{value.split('\n').map((v) => <span key={v} className="block">{v}</span>)}{sub && <span className="block text-caption font-normal">{sub}</span>}</b>
      {action}
      {copy && (
        <button type="button" aria-label={`Salin ${label}`} onClick={() => { void navigator.clipboard?.writeText(value); setDone(true); toast.show(`${label} disalin`); setTimeout(() => setDone(false), 1500) }}
          className="-mr-2 grid size-8 shrink-0 cursor-pointer place-items-center rounded-xs border-0 bg-transparent text-ink-muted transition-colors hover:bg-hover hover:text-ink motion-reduce:transition-none">
          {done ? <Check size={15} aria-hidden="true" className="text-success" /> : <Copy size={15} aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}

type Lokasi = 'jkt' | 'sby' | 'sg'
const LOKASI_LABEL: Record<Lokasi, string> = { jkt: 'Jakarta, Indonesia', sby: 'Surabaya, Indonesia', sg: 'Singapura' }
const server = { name: 'JH-JKT-07' }

/** Tombol ikon kecil di ujung baris untuk mengubah nilainya. */
function EditButton({ label, onClick, size = 15, className }: { label: string; onClick: () => void; size?: number; className?: string }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
      className={cn(className, '-mr-2 grid size-8 shrink-0 cursor-pointer place-items-center rounded-xs border-0 bg-transparent text-ink-muted transition-colors hover:bg-hover hover:text-ink motion-reduce:transition-none')}>
      <Pencil size={size} aria-hidden="true" />
    </button>
  )
}

export function HostingRingkasan() {
  const id = useParams().id ?? ''
  const api = useApi()
  const navigate = useNavigate()
  const { version } = useApiContext()
  const { data: h } = useAsync(() => api.getHosting(id), [api, id], version)
  const [rename, setRename] = useState(false)
  const [nama, setNama] = useState('')
  const [upgrade, setUpgrade] = useState(false)
  const [pindah, setPindah] = useState(false)
  const [lokasi, setLokasi] = useState<Lokasi>('jkt')
  const [draft, setDraft] = useState<Lokasi>('jkt')
  const toast = useToast()
  if (!h) return <HostingHeaderSkeleton />
  const sisa = h.dueDate ? selisihHari(h.dueDate, TODAY) : null
  const hot = h.usage.find((u) => u.used / u.total >= 0.85)
  const name = h.serviceName ?? 'Web Hosting'
  const canUpgrade = h.status === 'aktif'
  return (
    <div className="flex flex-col gap-4">
      <div className="mb-2 min-w-0">
        <div className="group/judul flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 text-display-mobile font-bold tracking-tight md:text-page">{name}</h1>
          <Badge tone={STATUS_TONE[h.status]} dot>{h.statusLabel}</Badge>
          <EditButton label="Ubah nama hosting" onClick={() => { setNama(name); setRename(true) }} size={18} className="-ml-1 opacity-0 transition-opacity focus-visible:opacity-100 group-hover/judul:opacity-100 max-md:opacity-100" />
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
        <CardHeader id="pakai-h" title="Pemakaian Resource" action={<span className="flex items-center gap-1.5 text-caption text-ink-muted"><Clock size={14} aria-hidden="true" />Data 24 jam terakhir</span>} />
        <div className="@container border-t border-line px-5 py-6"><div className="grid gap-6 @2xl:grid-cols-3 @2xl:gap-4">{h.usage.map((u) => <Ring key={u.label} u={u} />)}</div></div>
      </Card>

      <Card aria-labelledby="batas-h" className="fade-up" style={{ animationDelay: '50ms' }}>
        <CardHeader id="batas-h" title="Detail Resource" />
        <div className="border-t border-line">
          <Row label="Inode" value="182.400 dari 600.000" bar={30.4} tip="Jumlah file dan folder di hosting ini. Kalau penuh, kamu tidak bisa menambah file baru walau ruang penyimpanan masih ada." />
          <Row label="Bandwidth" value="38 GB dari Unlimited" tip="Total data yang dikirim ke pengunjung websitemu sejak awal bulan. Paket ini tanpa batas bandwidth." />
          <Row label="Entry Process (EP)" value="8 dari 40" bar={20} tip="Jumlah koneksi ke skrip websitemu (PHP, CGI) yang terbuka bersamaan. Kalau penuh, pengunjung bisa melihat galat 508." />
          <Row label="PHP Worker" value="4 dari 60" bar={6.7} tip="Jumlah permintaan PHP yang diproses bersamaan. Kalau penuh, pengunjung berikutnya menunggu giliran." />
          <Row label="NPROC" value="12 dari 120" bar={10} tip="Jumlah proses yang berjalan di akun hosting ini, termasuk cron, SSH, dan aplikasi Node.js." />
          <Row label="I/O" value="2,1 dari 10 MB/s" bar={21} tip="Kecepatan baca dan tulis disk. Kalau mentok, website terasa lambat saat memuat file atau database." />
          <Row label="IOPS" value="320 dari 2.048" bar={15.6} tip="Jumlah operasi baca dan tulis disk per detik." />
        </div>
      </Card>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card aria-labelledby="paket-h" className="fade-up" style={{ animationDelay: '70ms' }}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-5 py-4">
            <h2 id="paket-h" className="text-title font-semibold">Paket {h.plan}</h2>
            <p className="tabular-nums"><b className="text-title font-bold">{formatRupiah(h.priceMonthly)}</b><span className="text-caption text-ink-muted"> /bulan</span></p>
          </div>
          <div className="border-t border-line">
            <Row label="Dibuat pada" value="18 Des 2025" />
            <Row label="Berlaku sampai" value={h.dueDate ? formatTanggal(h.dueDate) : 'Belum aktif'}
              sub={sisa !== null && <span className={sisa <= 3 ? 'text-critical' : sisa <= 7 ? 'text-warning' : 'text-ink-muted'}>{sisa > 0 ? `${sisa} hari lagi` : sisa === 0 ? 'Berakhir hari ini' : `Lewat ${-sisa} hari`}</span>} />
            <Row label="Website" value="Tanpa batas" />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-line p-5">
            <Button variant="primary" className="btn-shine" onClick={() => navigate(`/hosting/perpanjang?hosting=${h.id}`)}>Perpanjang</Button>
            {canUpgrade && <Button variant="secondary" onClick={() => setUpgrade(true)}><ArrowUpCircle size={16} aria-hidden="true" />Upgrade paket</Button>}
          </div>
        </Card>
        <Card aria-labelledby="server-h" className="fade-up" style={{ animationDelay: '140ms' }}>
          <div className="flex items-center gap-1.5 px-5 py-4">
            <h2 id="server-h" className="text-title font-semibold">Server</h2>
            <InfoTip term="Server">Alamat dan lokasi server hosting ini. Dipakai untuk menghubungkan domain, login FTP, SSH, dan email.</InfoTip>
          </div>
          <div className="border-t border-line">
            <Row label="Nama server" value={server.name} />
            <Row label="Lokasi server" value={LOKASI_LABEL[lokasi]} action={<EditButton label="Ubah lokasi server" onClick={() => { setDraft(lokasi); setPindah(true) }} />} />
            <Row label="Hostname" value="panel-01.xcube.id" copy tip="Alamat server untuk login FTP, SSH, dan email." />
            <Row label="Alamat IP" value="103.150.197.24" copy tip="Alamat server hostingmu di internet. Dipakai saat mengarahkan domain lewat A record." />
            <Row label="Nameserver" value={'ns1.jagoanhosting.com\nns2.jagoanhosting.com'} copy tip="Penunjuk yang mengatur ke mana domainmu mengarah. Isi di pengaturan domain bila domainmu dibeli di tempat lain." />
          </div>
        </Card>
      </div>
      <Dialog open={pindah} title="Ubah lokasi server" description="Semua website, database, dan email di hosting ini ikut dipindahkan. Website bisa tidak bisa diakses sebentar saat proses pindah." onClose={() => setPindah(false)}
        footer={<><Button variant="ghost" onClick={() => setPindah(false)}>Batal</Button><Button variant="primary" disabled={draft === lokasi} onClick={() => { setLokasi(draft); setPindah(false); toast.show(`Permintaan pindah ke ${LOKASI_LABEL[draft]} dikirim`) }}>Pindahkan</Button></>}>
        <div className="pb-1"><Field id="lokasi-server" label="Lokasi baru"><Select id="lokasi-server" value={draft} onChange={(e) => setDraft(e.target.value as Lokasi)}>{(Object.keys(LOKASI_LABEL) as Lokasi[]).map((k) => <option key={k} value={k}>{LOKASI_LABEL[k]}</option>)}</Select></Field></div>
      </Dialog>
      <Dialog open={rename} title="Ubah nama hosting" description="Nama ini hanya tampil di panel kamu." onClose={() => setRename(false)}
        footer={<><Button variant="ghost" onClick={() => setRename(false)}>Batal</Button><Button variant="primary" disabled={!nama.trim() || nama.trim() === name} onClick={async () => { await api.renameHosting(h.id, nama); toast.show(`Nama hosting diubah menjadi ${nama.trim()}`); setRename(false) }}>Simpan</Button></>}>
        <div className="pb-1"><Field id="nama-hosting" label="Nama hosting"><TextInput id="nama-hosting" value={nama} maxLength={40} onChange={(e) => setNama(e.target.value)} /></Field></div>
      </Dialog>
      <UpgradeDialog open={upgrade} hosting={h} name={name} onClose={() => setUpgrade(false)} />
    </div>
  )
}
