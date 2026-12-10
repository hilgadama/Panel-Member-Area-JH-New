import { Archive, CalendarClock, Check, ChevronRight, Clock, Copy, Database, FolderOpen, Mail, Pencil, TriangleAlert, Zap, type LucideIcon } from 'lucide-react'
import { cn } from '../components/ui/cn'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import type { Usage } from '../api/types'
import { Badge } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { Button, LinkButton } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { Card, CardHeader } from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import { InfoTip } from '../components/ui/InfoTip'
import { HostingHeaderSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { UpgradeDialog } from './HostingMenu'
import { STATUS_TONE } from './Ringkasan'
import { TODAY } from '../api/fixtures'
import { formatTanggal, selisihHari } from '../lib/format'

export const fmt = (n: number) => String(n).replace('.', ',')

const R = 42 // jari-jari pita donat
const C = 2 * Math.PI * R
const RE = 51.5 // jari-jari garis tepi gelap di luar bagian terpakai
const CE = 2 * Math.PI * RE
const GAP = 1.6 // celah tipis di antara bagian terpakai dan sisa
const SHADOW = { filter: 'drop-shadow(0 4px 10px rgb(29 31 34 / 0.10))' }

/** Warna semantik pemakaian: biru saat masih lega, kuning saat separuh, merah saat hampir habis. */
export const meterTone = (pct: number) => (pct >= 85 ? 'high' : pct >= 50 ? 'mid' : 'low')
const METER = {
  low: { stroke: 'stroke-meter-low', bg: 'bg-meter-low' },
  mid: { stroke: 'stroke-meter-mid', bg: 'bg-meter-mid' },
  high: { stroke: 'stroke-meter-high', bg: 'bg-meter-high' },
}

/** Donat pemakaian bergaya timbul: piringan bergaris tepi, pita terpakai berwarna semantik (biru < 50%, kuning 50–84%, merah ≥ 85%) dengan tepi lebih gelap, pita abu (sisa), dan lingkaran tengah yang terangkat.
 *  Default tengahnya persentase terpakai; hover oranye menampilkan jumlah terpakai, hover abu jumlah tersisa (angka saja, satuannya di samping).
 *  `extra` ditambahkan di bawah legenda (mis. puncak dan rata-rata di halaman Pemakaian Resource).
 *  Di kanan: nama resource, lalu legenda titik oranye (terpakai) dan titik abu (total) yang ikut menyorot saat hover. */
export function Ring({ u, extra }: { u: Usage; extra?: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState<'used' | 'free' | null>(null)
  useEffect(() => { const t = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(t) }, [])
  const pct = Math.min(100, Math.round((u.used / u.total) * 100))
  const free = Math.max(0, Math.round((u.total - u.used) * 10) / 10)
  const full = pct >= 85
  const tone = METER[meterTone(pct)]
  const p = ready ? pct / 100 : 0
  const gap = pct > 0 && pct < 100 ? GAP : 0
  const usedLen = Math.max(0, C * p - gap)
  const freeLen = Math.max(0, C * (1 - p) - gap)
  const on = (part: 'used' | 'free') => ({ onMouseEnter: () => setHover(part), onMouseLeave: () => setHover(null) })
  const zoom = (part: 'used' | 'free') => ({ transformOrigin: '60px 60px', transform: hover === part ? 'scale(1.07)' : 'scale(1)' })
  const move = 'transition-[transform,opacity,stroke-dasharray,stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none'
  const fade = 'transition-[color,opacity] duration-200 motion-reduce:transition-none'
  return (
    <div role="img" aria-label={`${u.label}: ${pct}% terpakai, ${fmt(u.used)} dari ${fmt(u.total)} ${u.unit}, sisa ${fmt(free)} ${u.unit}${full ? ', hampir penuh' : ''}`} className="flex items-center gap-4 @5xl:gap-5">
      <div className="relative aspect-square w-[46%] min-w-28 max-w-40 shrink-0">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90 overflow-visible" aria-hidden="true">
          {/* Piringan dasar dengan garis tepi dan bayangan lembut */}
          <circle cx="60" cy="60" r="58" className="fill-surface stroke-line" strokeWidth="1" style={SHADOW} />
          {/* Sisa (abu) */}
          <g style={zoom('free')} className={cn(move, hover === 'used' && 'opacity-50')} {...on('free')}>
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="16" strokeDasharray={`${freeLen} ${C}`} strokeDashoffset={-(C * p + gap / 2)}
              className={cn(move, '[pointer-events:stroke] cursor-default', hover === 'free' ? 'stroke-line-2' : 'stroke-hover')} />
          </g>
          {/* Terpakai (warna semantik) dengan tepi luar lebih gelap */}
          <g style={zoom('used')} className={cn(move, hover === 'free' && 'opacity-50')} {...on('used')}>
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="16" strokeDasharray={`${usedLen} ${C}`} strokeDashoffset={-gap / 2}
              className={cn(move, tone.stroke, 'duration-1000 [pointer-events:stroke] cursor-default')} />
            <circle cx="60" cy="60" r={RE} fill="none" strokeWidth="3" strokeDasharray={`${Math.max(0, CE * p - gap)} ${CE}`} strokeDashoffset={-gap / 2}
              className={cn(move, tone.stroke, 'duration-1000 [filter:brightness(0.82)]')} />
          </g>
          {/* Lingkaran tengah yang terangkat */}
          <circle cx="60" cy="60" r="32" className="pointer-events-none fill-surface stroke-line" strokeWidth="1" style={SHADOW} />
        </svg>
        <span key={hover ?? 'pct'} className="fade-up pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <b className={cn('text-heading font-bold leading-none tabular-nums @5xl:text-title', full && 'text-critical')}>
            {hover === null ? `${pct}%` : fmt(hover === 'used' ? u.used : free)}
          </b>
          <span className="mt-1 text-caption text-ink-muted">{hover === 'free' ? 'tersisa' : 'terpakai'}</span>
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="font-semibold">{u.label}</p>
        <p className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 whitespace-nowrap tabular-nums', fade, hover === 'free' && 'opacity-50')}>
          <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-pill', tone.bg)} />
          <b className={cn('text-title font-bold', fade, full && 'text-critical')}>{fmt(u.used)} {u.unit}</b>
          {full && <Badge tone="crit">Segera upgrade</Badge>}
        </p>
        <p className={cn('flex items-center gap-2 whitespace-nowrap text-ink-muted tabular-nums', fade, hover === 'used' && 'opacity-50', hover === 'free' && 'text-ink')}>
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-pill border border-line-strong bg-hover" />
          dari {fmt(u.total)} {u.unit}
        </p>
        {extra}
      </div>
    </div>
  )
}

/** Satu kalimat peringatan per resource yang hampir penuh (>= 85%): dampak dan langkahnya, ditambah sisa kapasitas. */
const ADVICE: Record<string, (sisa: string) => string> = {
  CPU: (sisa) => `CPU hampir penuh (sisa ${sisa}) dan website bisa melambat, matikan plugin yang berat atau upgrade paket.`,
  RAM: (sisa) => `RAM hampir penuh (sisa ${sisa}) dan proses bisa berhenti mendadak, tutup aplikasi yang tidak dipakai atau upgrade paket.`,
  Storage: (sisa) => `Penyimpanan hampir penuh (sisa ${sisa}), hapus file lama atau upgrade paket supaya upload tidak gagal.`,
}

/** Peringatan di atas donat: satu kotak merah berisi satu kalimat per resource yang hampir penuh. `action` menampilkan tombol tindak lanjut (mis. Upgrade paket). */
export function UsageAlerts({ usage, action, children }: { usage: Usage[]; action?: ReactNode; children?: ReactNode }) {
  const hot = usage.filter((u) => u.used / u.total >= 0.85)
  if (hot.length === 0 && !children) return null
  return (
    <div className="flex flex-col gap-2">
      {hot.map((u) => {
        const sisa = `${fmt(+(u.total - u.used).toFixed(1))} ${u.unit}`
        return (
          <Banner key={u.label} tone="crit" icon={<TriangleAlert size={20} aria-hidden="true" className="shrink-0" />} actions={action}>
            {(ADVICE[u.label] ?? ((x: string) => `${u.label} hampir penuh (sisa ${x}), kurangi pemakaiannya atau upgrade paket.`))(sisa)}
          </Banner>
        )
      })}
      {children}
    </div>
  )
}

/** Baris label dan nilai; garis pemisah tidak menyentuh tepi kartu. `tip` menambahkan ikon penjelasan, `bar` bilah pemakaian kecil. */
export function Row({ label, value, sub, copy, tip, bar, delay, valueClass, action }: { label: string; value: string; sub?: ReactNode; copy?: boolean; tip?: string; bar?: number; delay?: number; valueClass?: string; action?: ReactNode }) {
  const toast = useToast()
  const [done, setDone] = useState(false)
  return (
    <div className="row-line flex min-h-12 items-center gap-3 px-5 py-2">
      <span className="flex flex-1 items-center gap-1.5 text-ink-muted">{label}{tip && <InfoTip term={label}>{tip}</InfoTip>}</span>
      {bar !== undefined && <span className="hidden w-24 sm:block"><ProgressBar value={bar} label={`Pemakaian ${label}`} delay={delay} /></span>}
      <b className={cn('text-right font-bold tabular-nums', bar !== undefined && 'sm:min-w-28', valueClass)}>{value.split('\n').map((v) => <span key={v} className="block">{v}</span>)}{sub && <span className="block text-caption font-normal">{sub}</span>}</b>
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

export type Lokasi = 'jkt' | 'sby' | 'sg'
export const LOKASI_LABEL: Record<Lokasi, string> = { jkt: 'Jakarta, Indonesia', sby: 'Surabaya, Indonesia', sg: 'Singapura' }
export const server = { name: 'JH-JKT-07' }

/** Batas resource paket: nilai ditulis ringkas "terpakai / batas". `brief` = tampil juga di Ringkasan. */
export const RESOURCES: { label: string; value: string; bar?: number; tip: string; brief?: boolean }[] = [
  { label: 'Inode', brief: true, value: '182,4k / 600k', bar: 30.4, tip: 'Jumlah file dan folder di hosting ini. Kalau penuh, kamu tidak bisa menambah file baru walau ruang penyimpanan masih ada.' },
  { label: 'Bandwidth', value: '38 GB / Unlimited', tip: 'Total data yang dikirim ke pengunjung websitemu sejak awal bulan. Paket ini tanpa batas bandwidth.' },
  { label: 'Entry Process (EP)', brief: true, value: '8 / 40', bar: 20, tip: 'Jumlah koneksi ke skrip websitemu (PHP, CGI) yang terbuka bersamaan. Kalau penuh, pengunjung bisa melihat galat 508.' },
  { label: 'PHP Worker', brief: true, value: '4 / 60', bar: 6.7, tip: 'Jumlah permintaan PHP yang diproses bersamaan. Kalau penuh, pengunjung berikutnya menunggu giliran.' },
  { label: 'NPROC', value: '12 / 120', bar: 10, tip: 'Jumlah proses yang berjalan di akun hosting ini, termasuk cron, SSH, dan aplikasi Node.js.' },
  { label: 'I/O', brief: true, value: '0 / 10 MB/s', bar: 0, tip: 'Kecepatan baca dan tulis disk. Kalau mentok, website terasa lambat saat memuat file atau database.' },
  { label: 'IOPS', value: '0 / 2.048', bar: 0, tip: 'Jumlah operasi baca dan tulis disk per detik.' },
]

/** Tombol ikon kecil di ujung baris untuk mengubah nilainya. */
export function EditButton({ label, onClick, size = 15, className }: { label: string; onClick: () => void; size?: number; className?: string }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
      className={cn(className, '-mr-2 grid size-8 shrink-0 cursor-pointer place-items-center rounded-xs border-0 bg-transparent text-ink-muted transition-colors hover:bg-hover hover:text-ink motion-reduce:transition-none')}>
      <Pencil size={size} aria-hidden="true" />
    </button>
  )
}

/** Satu baris di kartu Akses Cepat: ikon tanpa latar, judul, keterangan, lalu tombol aksi atau panah (seluruh baris jadi tautan). */
function QuickRow({ icon: Icon, title, text, to, action }: { icon: LucideIcon; title: string; text: ReactNode; to?: string; action?: ReactNode }) {
  const body = (
    <>
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-ink-secondary" />
      <span className="min-w-0 flex-1"><b className="block font-semibold">{title}</b><span className="block truncate text-ink-muted">{text}</span></span>
    </>
  )
  if (to && !action) return (
    <Link to={to} className="row-line flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-hover motion-reduce:transition-none">
      {body}<ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink-muted" />
    </Link>
  )
  return <div className="row-line flex items-center gap-4 px-5 py-3.5">{body}{action}</div>
}

/** Tautan kecil "Lihat Detail" di kanan judul kartu. */
function DetailLink({ to, label = 'Lihat Detail' }: { to: string; label?: string }) {
  return <Link to={to} className="inline-flex items-center gap-1 text-caption-strong font-bold text-brand-600 hover:underline">{label}<ChevronRight size={14} aria-hidden="true" /></Link>
}

export function HostingRingkasan() {
  const id = useParams().id ?? ''
  const api = useApi()
  const { version } = useApiContext()
  const { data: h } = useAsync(() => api.getHosting(id), [api, id], version)
  const [rename, setRename] = useState(false)
  const [nama, setNama] = useState('')
  const [upgrade, setUpgrade] = useState(false)
  const [pindah, setPindah] = useState(false)
  const [lokasi, setLokasi] = useState<Lokasi>('jkt')
  const [draft, setDraft] = useState<Lokasi>('jkt')
  const toast = useToast()
  const [params] = useSearchParams()
  if (!h) return <HostingHeaderSkeleton />
  const name = h.serviceName ?? 'Web Hosting'
  const canUpgrade = h.status === 'aktif'
  const base = `/hosting/${h.id}`
  const legacy = params.get('tab')
  if (legacy === 'paket' || legacy === 'resource') return <Navigate to={`${base}/${legacy}`} replace />
  const sisa = h.dueDate ? selisihHari(h.dueDate, TODAY) : null
  const expiring = h.status === 'aktif' && sisa !== null && sisa <= 30
  return (
    <div className="flex flex-col gap-4">
      <div className="mb-2 min-w-0">
        <div className="group/judul flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 text-display-mobile font-bold tracking-tight md:text-page">{name}</h1>
          <Badge tone={STATUS_TONE[h.status]} dot>{h.statusLabel}</Badge>
          <EditButton label="Ubah nama hosting" onClick={() => { setNama(name); setRename(true) }} size={18} className="-ml-1" />
        </div>
        <p className="mt-1 text-ink-muted">Paket {h.plan}</p>
      </div>
      <UsageAlerts usage={h.usage} action={canUpgrade ? <Button size="sm" onClick={() => setUpgrade(true)}>Upgrade paket</Button> : undefined}>
        {expiring && (
          <Banner tone={sisa! <= 0 ? 'crit' : 'warn'} icon={<CalendarClock size={20} aria-hidden="true" className="shrink-0" />}
            actions={<LinkButton to={`/hosting/perpanjang?hosting=${h.id}`} size="sm">Perpanjang</LinkButton>}>
            {sisa! > 0 ? `Hosting berakhir ${formatTanggal(h.dueDate!)} (${sisa} hari lagi), perpanjang supaya website tetap aktif.` : `Hosting sudah berakhir ${formatTanggal(h.dueDate!)}, perpanjang supaya website kembali aktif.`}
          </Banner>
        )}
      </UsageAlerts>
      <Card aria-labelledby="pakai-h" className="fade-up">
        <CardHeader id="pakai-h" title="Pemakaian Resource" action={<DetailLink to={`${base}/resource`} label="Lihat Detail Resource" />} />
        <div className="@container border-t border-line px-5 py-6"><div className="grid gap-6 @2xl:grid-cols-3 @2xl:gap-4">{h.usage.map((u) => <Ring key={u.label} u={u} />)}</div></div>
        <p className="flex items-center gap-1.5 border-t border-line px-5 py-3 text-caption text-ink-muted"><Clock size={14} aria-hidden="true" />Data 24 jam terakhir</p>
      </Card>

      <div className="@container">
        <div className="grid items-start gap-4 @4xl:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Card aria-labelledby="paket-h" className="fade-up" style={{ animationDelay: '125ms' }}>
              <CardHeader id="paket-h" title="Informasi Paket" action={<DetailLink to={`${base}/paket`} />} />
            <div className="border-t border-line">
              <Row label="Nama paket" value={`Hosting ${h.plan}`} />
              <Row label="Berlaku sampai" value={h.dueDate ? formatTanggal(h.dueDate) : 'Belum aktif'}
                sub={sisa !== null && <span className={sisa <= 3 ? 'text-critical' : sisa <= 7 ? 'text-warning' : 'text-ink-muted'}>{sisa > 0 ? `${sisa} hari lagi` : sisa === 0 ? 'Berakhir hari ini' : `Lewat ${-sisa} hari`}</span>} />
            </div>
            </Card>
              <Card aria-labelledby="server-h" className="fade-up" style={{ animationDelay: '150ms' }}>
              <CardHeader id="server-h" title="Informasi Server" />
              <div className="border-t border-line">
                <Row label="Nama server" value={server.name} />
                <Row label="Lokasi server" value={LOKASI_LABEL[lokasi]} action={<EditButton label="Ubah lokasi server" onClick={() => { setDraft(lokasi); setPindah(true) }} />} />
                <Row label="Alamat IP" value="103.150.197.24" copy tip="Alamat server hostingmu di internet. Dipakai saat mengarahkan domain lewat A record." />
                <Row label="Nameserver" value={'ns1.jagoanhosting.com\nns2.jagoanhosting.com'} copy tip="Penunjuk yang mengatur ke mana domainmu mengarah. Isi di pengaturan domain bila domainmu dibeli di tempat lain." />
              </div>
            </Card>
          </div>
          <div className="flex flex-col gap-4">
            <Card aria-labelledby="pintas-h" className="fade-up" style={{ animationDelay: '100ms' }}>
              <CardHeader id="pintas-h" title="Akses Cepat" />
              <div className="border-t border-line">
                <QuickRow icon={Database} title="Database" text="Buat database MySQL dan atur penggunanya"
                  action={<LinkButton to={`${base}/database`} size="sm" aria-label="Kelola Database">Kelola</LinkButton>} />
                <QuickRow icon={FolderOpen} title="File Manager" text="Unggah, ubah, dan rapikan file website"
                  action={<LinkButton to={`${base}/file-manager`} size="sm" aria-label="Buka File Manager">Buka</LinkButton>} />
                <QuickRow icon={Archive} title="Backup" to={`${base}/backup`} text="Dicadangkan otomatis setiap hari" />
                <QuickRow icon={Zap} title="Cache" text="Bersihkan bila perubahan belum tampil"
                  action={<Button size="sm" onClick={() => toast.show('Cache dibersihkan')}>Bersihkan</Button>} />
                <QuickRow icon={Mail} title="Email" to={`${base}/email`} text="Akun email dengan nama domainmu" />
              </div>
            </Card>
          </div>
        </div>
      </div>
      <Dialog open={rename} title="Ubah nama hosting" description="Nama ini hanya tampil di panel kamu." onClose={() => setRename(false)}
        footer={<><Button variant="ghost" onClick={() => setRename(false)}>Batal</Button><Button variant="primary" disabled={!nama.trim() || nama.trim() === name} onClick={async () => { await api.renameHosting(h.id, nama); toast.show(`Nama hosting diubah menjadi ${nama.trim()}`); setRename(false) }}>Simpan</Button></>}>
        <div className="pb-1"><Field id="nama-hosting" label="Nama hosting"><TextInput id="nama-hosting" value={nama} maxLength={40} onChange={(e) => setNama(e.target.value)} /></Field></div>
      </Dialog>
      <Dialog open={pindah} title="Ubah lokasi server" description="Semua website, database, dan email di hosting ini ikut dipindahkan. Website bisa tidak bisa diakses sebentar saat proses pindah." onClose={() => setPindah(false)}
        footer={<><Button variant="ghost" onClick={() => setPindah(false)}>Batal</Button><Button variant="primary" disabled={draft === lokasi} onClick={() => { setLokasi(draft); setPindah(false); toast.show(`Permintaan pindah ke ${LOKASI_LABEL[draft]} dikirim`) }}>Pindahkan</Button></>}>
        <div className="pb-1"><Field id="lokasi-server" label="Lokasi baru"><Select id="lokasi-server" value={draft} onChange={(e) => setDraft(e.target.value as Lokasi)}>{(Object.keys(LOKASI_LABEL) as Lokasi[]).map((k) => <option key={k} value={k}>{LOKASI_LABEL[k]}</option>)}</Select></Field></div>
      </Dialog>
      <UpgradeDialog open={upgrade} hosting={h} name={name} onClose={() => setUpgrade(false)} />
    </div>
  )
}
