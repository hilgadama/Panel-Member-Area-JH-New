import { Box, ChevronRight, Database, FileText, Folder, FolderOpen, Link2, Mail, Plus, Server, Settings, ShieldCheck, Upload } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import type { DatabaseItem, FtpAccount, HostingApp, HostingSummary, Usage } from '../api/types'
import { useAsync } from '../api/useAsync'
import { HOSTING_SECTIONS } from '../components/layout/crumbs'
import { PageHeader } from '../components/layout/Page'
import { ResourcePage } from '../components/resource/ResourcePage'
import { Badge } from '../components/ui/Badge'
import { Button, LinkButton } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Skeleton } from '../components/ui/Skeleton'
import { Switch } from '../components/ui/Switch'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal } from '../lib/format'
import { MailboxesPage } from './menu'
import { STATUS_TONE } from './Ringkasan'

const fmt = (n: number) => String(n).replace('.', ',')

function UsageMeter({ u }: { u: Usage }) {
  const pct = (u.used / u.total) * 100
  const hot = pct >= 85
  const note = hot ? 'Hampir penuh, pertimbangkan upgrade' : pct < 60 ? 'Normal' : `${Math.round(pct)}% terpakai`
  return (
    <div className="flex min-w-0 flex-[1_1_12rem] flex-col gap-2">
      <div className="flex justify-between gap-2"><span className="text-caption-strong font-semibold uppercase tracking-wide text-ink-muted">{u.label}</span><span className="text-caption-strong font-bold tabular-nums">{fmt(u.used)} / {fmt(u.total)} {u.unit}</span></div>
      <ProgressBar value={pct} tone={hot ? 'warn' : 'brand'} label={`Pemakaian ${u.label}`} />
      <span className={hot ? 'text-caption font-semibold text-warning' : 'text-caption text-ink-muted'}>{note}</span>
    </div>
  )
}

/** Kartu identitas hosting + pemakaian resource, dipakai di semua halaman hosting. */
export function HostingHeader({ id }: { id: string }) {
  const api = useApi()
  const { data: h } = useAsync(() => api.getHosting(id), [api, id])
  if (!h) return <Skeleton className="mb-6 h-44 rounded-lg" />
  return (
    <Card aria-label="Ringkasan hosting" className="mb-6 flex flex-col gap-5 p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5"><h2 className="truncate text-heading font-bold">{h.domain}</h2><Badge tone={STATUS_TONE[h.status]} dot>{h.statusLabel}</Badge></div>
          <p className="text-caption text-ink-muted">Web Hosting · {h.plan} · {formatRupiah(h.priceMonthly)}/bln · ID <span className="font-mono text-mono-sm">SVC-{h.id.toUpperCase()}WQTL1F</span></p>
        </div>
        <LinkButton to={`/hosting/${h.id}/file-manager`} variant="secondary"><FolderOpen size={16} aria-hidden="true" />File manager</LinkButton>
      </div>
      <div className="flex flex-wrap gap-x-8 gap-y-4">{h.usage.map((u) => <UsageMeter key={u.label} u={u} />)}</div>
    </Card>
  )
}

const useId = () => useParams().id ?? ''
const APP_STATUS = { aktif: { tone: 'ok', label: 'Aktif' }, berhenti: { tone: 'crit', label: 'Berhenti' }, deploy: { tone: 'info', label: 'Sedang deploy' } } as const

export function HostingList() {
  const api = useApi()
  return (
    <ResourcePage<HostingSummary>
      title="Website & Hosting" description="Semua hosting kamu. Pilih satu untuk mengelola website, database, dan file-nya."
      load={() => api.listHostings()} deps={[api]}
      headerActions={<LinkButton to="/pesan" variant="primary"><Plus size={16} strokeWidth={2.2} aria-hidden="true" />Beli hosting baru</LinkButton>}
      empty={{ kind: 'hosting', title: 'Belum ada hosting', text: 'Mulai dari paket Rp 25.000 per bulan. SSL dan backup harian sudah termasuk.' }}
      emptyAction={<LinkButton to="/pesan" variant="primary">Pilih paket hosting</LinkButton>}
      columns={[
        { header: 'Layanan', width: 'minmax(0,2fr)', primary: true, cell: (r) => <><span className="block truncate">{r.domain}</span><span className="text-caption font-normal text-ink-muted">Web Hosting · {r.plan}</span></> },
        { header: 'Status', cell: (r) => <Badge tone={STATUS_TONE[r.status]} dot>{r.statusLabel}</Badge> },
        { header: 'Jatuh tempo', cell: (r) => <span className="tabular-nums">{r.dueDate ? formatTanggal(r.dueDate) : '-'}</span> },
        { header: 'Harga', cell: (r) => <span className="tabular-nums">{formatRupiah(r.priceMonthly)}/bln</span> },
      ]}
      actions={(r) => <LinkButton to={`/hosting/${r.id}/aplikasi`} variant="secondary" size="sm" aria-label={`Kelola ${r.domain}`}>Kelola<ChevronRight size={14} aria-hidden="true" /></LinkButton>}
    />
  )
}

const QUICK = [
  { slug: 'aplikasi', icon: Box, text: 'Website dan aplikasi yang berjalan, termasuk Docker.' }, { slug: 'database', icon: Database, text: 'Buat dan kelola database MySQL atau PostgreSQL.' },
  { slug: 'ftp', icon: Link2, text: 'Akun FTP untuk mengunggah file dari komputermu.' }, { slug: 'email', icon: Mail, text: 'Akun email dengan nama domainmu.' },
  { slug: 'keamanan', icon: ShieldCheck, text: 'SSL, perlindungan malware, dan backup.' }, { slug: 'pengaturan', icon: Settings, text: 'Versi PHP, zona waktu, dan pembatalan layanan.' },
]
export function HostingRingkasan() {
  const id = useId()
  return (
    <>
      <HostingHeader id={id} />
      <h1 className="mb-3 text-title font-semibold">Kelola hosting ini</h1>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {QUICK.map((q) => (
          <Link key={q.slug} to={`/hosting/${id}/${q.slug}`} className="flex gap-3 rounded-lg border border-line p-4 text-ink hover:bg-surface-subtle">
            <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-brand-50 text-brand-500"><q.icon size={18} aria-hidden="true" /></span>
            <span><b className="block font-semibold">{HOSTING_SECTIONS.find((s) => s.slug === q.slug)?.label}</b><span className="text-ink-muted">{q.text}</span></span>
          </Link>
        ))}
      </div>
    </>
  )
}

export function HostingAplikasi() {
  const id = useId()
  const api = useApi()
  return (
    <>
      <HostingHeader id={id} />
      <ResourcePage<HostingApp>
        title="Website & aplikasi" description="Website dan aplikasi yang berjalan di hosting ini, termasuk berbasis Docker."
        load={() => api.listApps(id)} deps={[api, id]}
        empty={{ kind: 'hosting', title: 'Belum ada aplikasi', text: 'Pasang WordPress, jalankan container Docker, atau unggah kode sendiri.' }}
        create={{
          label: 'Buat aplikasi', title: 'Buat aplikasi baru', submit: 'Buat aplikasi',
          fields: [{ name: 'name', label: 'Nama aplikasi', required: true, placeholder: 'contoh: toko-utama' }, { name: 'how', label: 'Cara membuat', type: 'select', options: ['Pakai template', 'Docker', 'Deploy dari source code'] }],
          make: (v) => ({ id: `ap-${Date.now()}`, name: v.name, domain: `${v.name}.panel-01.xcube.id`, tech: v.how === 'Docker' ? 'Docker' : v.how === 'Pakai template' ? 'WordPress' : 'Kode sendiri', status: 'deploy' }),
          toast: (r) => `Aplikasi ${r.name} sedang di-deploy`,
        }}
        columns={[
          { header: 'Nama', width: 'minmax(0,1.3fr)', primary: true, cell: (r) => <><span className="block truncate">{r.name}</span><span className="text-caption font-normal text-ink-muted">{r.tech}</span></> },
          { header: 'Domain', width: 'minmax(0,2fr)', cell: (r) => <span className="block truncate font-mono text-mono-sm text-ink-secondary">{r.domain}</span> },
          { header: 'Status', cell: (r) => <Badge tone={APP_STATUS[r.status].tone} dot>{APP_STATUS[r.status].label}</Badge> },
        ]}
        actions={(r, ctx) => (
          <>
            {r.status !== 'deploy' && (
              <Button size="sm" variant="secondary" onClick={() => { ctx.update({ ...r, status: r.status === 'aktif' ? 'berhenti' : 'aktif' }); ctx.toast(r.status === 'aktif' ? `${r.name} dihentikan` : `${r.name} dijalankan`) }}>{r.status === 'aktif' ? 'Hentikan' : 'Jalankan'}</Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => ctx.confirmRemove(r, { title: `Hapus ${r.name}?`, text: 'Aplikasi dan datanya akan dihapus dari hosting ini. Tindakan ini tidak bisa dibatalkan.', confirm: 'Hapus aplikasi', toast: `${r.name} dihapus` })}>Hapus</Button>
          </>
        )}
      />
    </>
  )
}

export function HostingDatabase() {
  const id = useId()
  const api = useApi()
  return (
    <>
      <HostingHeader id={id} />
      <ResourcePage<DatabaseItem>
        title="Database" description="Database yang dipakai website dan aplikasimu."
        load={() => api.listDatabases(id)} deps={[api, id]}
        empty={{ kind: 'kosong', title: 'Belum ada database', text: 'Buat database pertamamu untuk WordPress atau aplikasi lain.' }}
        create={{
          label: 'Buat database', title: 'Buat database baru', submit: 'Buat database',
          fields: [{ name: 'name', label: 'Nama database', required: true, placeholder: 'contoh: toko_utama' }, { name: 'engine', label: 'Jenis', type: 'select', options: ['MySQL', 'PostgreSQL'] }],
          make: (v) => ({ id: `db-${Date.now()}`, name: v.name, engine: v.engine as DatabaseItem['engine'], sizeMb: 0 }),
          toast: (r) => `Database ${r.name} berhasil dibuat`,
        }}
        columns={[
          { header: 'Nama', primary: true, cell: (r) => <span className="font-mono text-mono">{r.name}</span> },
          { header: 'Jenis', cell: (r) => <Badge>{r.engine}</Badge> },
          { header: 'Ukuran', cell: (r) => <span className="tabular-nums">{r.sizeMb} MB</span> },
        ]}
        actions={(r, ctx) => <Button size="sm" variant="ghost" onClick={() => ctx.confirmRemove(r, { title: `Hapus database ${r.name}?`, text: 'Semua tabel dan data di dalamnya ikut terhapus.', confirm: 'Hapus database', toast: `Database ${r.name} dihapus` })}>Hapus</Button>}
      />
    </>
  )
}

export function HostingFtp() {
  const id = useId()
  const api = useApi()
  return (
    <>
      <HostingHeader id={id} />
      <ResourcePage<FtpAccount>
        title="FTP" description="Akun untuk mengunggah file lewat aplikasi FTP seperti FileZilla."
        load={() => api.listFtp(id)} deps={[api, id]}
        empty={{ kind: 'kosong', title: 'Belum ada akun FTP', text: 'Buat akun supaya bisa mengunggah file dari komputermu.' }}
        create={{
          label: 'Buat akun FTP', title: 'Buat akun FTP', submit: 'Buat akun',
          fields: [{ name: 'user', label: 'Nama pengguna', required: true, placeholder: 'contoh: toko', hint: 'Akan menjadi nama@domainmu' }, { name: 'dir', label: 'Folder tujuan', placeholder: '/public_html', optional: true }],
          make: (v) => ({ id: `f-${Date.now()}`, username: `${v.user}@tokobatiksekar.com`, directory: v.dir || '/public_html' }),
          toast: (r) => `Akun ${r.username} berhasil dibuat`,
        }}
        columns={[
          { header: 'Pengguna', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="font-mono text-mono">{r.username}</span> },
          { header: 'Folder', cell: (r) => <span className="font-mono text-mono-sm text-ink-secondary">{r.directory}</span> },
        ]}
        actions={(r, ctx) => (
          <>
            <Button size="sm" variant="secondary" onClick={() => ctx.toast(`Link atur ulang password dikirim untuk ${r.username}`)}>Ganti password</Button>
            <Button size="sm" variant="ghost" onClick={() => ctx.confirmRemove(r, { title: `Hapus akun ${r.username}?`, text: 'Akun ini tidak bisa lagi dipakai untuk mengunggah file.', confirm: 'Hapus akun', toast: `Akun ${r.username} dihapus` })}>Hapus</Button>
          </>
        )}
      />
    </>
  )
}

export function HostingEmail() {
  const id = useId()
  return <><HostingHeader id={id} /><MailboxesPage /></>
}

type Entry = { id: string; name: string; type: 'folder' | 'file'; size: string; modified: string }
const TREE: Record<string, Entry[]> = {
  '/': [
    { id: 'e1', name: 'public_html', type: 'folder', size: '-', modified: '2 Des 2026' }, { id: 'e2', name: 'logs', type: 'folder', size: '-', modified: '3 Des 2026' }, { id: 'e3', name: 'backup', type: 'folder', size: '-', modified: '3 Des 2026' },
  ],
  '/public_html': [
    { id: 'e4', name: 'wp-content', type: 'folder', size: '-', modified: '30 Nov 2026' }, { id: 'e5', name: 'index.php', type: 'file', size: '405 B', modified: '12 Nov 2026' },
    { id: 'e6', name: 'wp-config.php', type: 'file', size: '3 KB', modified: '12 Nov 2026' }, { id: 'e7', name: '.htaccess', type: 'file', size: '1 KB', modified: '20 Nov 2026' },
  ],
}
export function HostingFileManager() {
  const id = useId()
  const api = useApi()
  const toast = useToast()
  const [path, setPath] = useState('/')
  const segs = path.split('/').filter(Boolean)
  return (
    <>
      <HostingHeader id={id} />
      <ResourcePage<Entry>
        title="File manager" description="Lihat dan atur file website langsung dari panel."
        load={async () => { await api.listFtp(id); return TREE[path] ?? [] }} deps={[api, id, path]}
        before={
          <nav aria-label="Lokasi folder" className="mb-4 flex flex-wrap items-center gap-1 font-semibold">
            <button type="button" onClick={() => setPath('/')} className="cursor-pointer rounded-xs border-0 bg-transparent px-1.5 py-1 text-brand-700 hover:bg-hover">root</button>
            {segs.map((s, i) => <span key={i} className="inline-flex items-center gap-1"><ChevronRight size={14} aria-hidden="true" className="text-ink-muted" /><button type="button" onClick={() => setPath('/' + segs.slice(0, i + 1).join('/'))} className="cursor-pointer rounded-xs border-0 bg-transparent px-1.5 py-1 text-brand-700 hover:bg-hover">{s}</button></span>)}
          </nav>
        }
        headerActions={<Button onClick={() => toast.show('Unggah file belum tersambung di tampilan contoh ini', 'info')}><Upload size={16} aria-hidden="true" />Unggah file</Button>}
        empty={{ kind: 'kosong', title: 'Folder ini kosong', text: 'Unggah file atau buat folder baru.' }}
        create={{ label: 'Folder baru', title: 'Buat folder baru', submit: 'Buat folder', fields: [{ name: 'name', label: 'Nama folder', required: true }], make: (v) => ({ id: `e-${Date.now()}`, name: v.name, type: 'folder', size: '-', modified: '3 Des 2026' }), toast: (r) => `Folder ${r.name} dibuat` }}
        columns={[
          { header: 'Nama', width: 'minmax(0,2fr)', primary: true, cell: (r) => r.type === 'folder'
            ? <button type="button" onClick={() => setPath(path === '/' ? `/${r.name}` : `${path}/${r.name}`)} className="inline-flex max-w-full cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-semibold text-ink hover:text-brand-700"><Folder size={16} aria-hidden="true" className="shrink-0 text-brand-500" /><span className="truncate">{r.name}</span></button>
            : <span className="inline-flex max-w-full items-center gap-2"><FileText size={16} aria-hidden="true" className="shrink-0 text-ink-muted" /><span className="truncate">{r.name}</span></span> },
          { header: 'Ukuran', cell: (r) => <span className="tabular-nums">{r.size}</span> },
          { header: 'Diubah', cell: (r) => <span className="text-ink-muted">{r.modified}</span> },
        ]}
        actions={(r, ctx) => <Button size="sm" variant="ghost" onClick={() => ctx.confirmRemove(r, { title: `Hapus ${r.name}?`, text: 'File yang dihapus tidak bisa dikembalikan.', confirm: 'Hapus', toast: `${r.name} dihapus` })}>Hapus</Button>}
      />
    </>
  )
}

function SecurityRow({ title, text, initial, extra }: { title: string; text: string; initial: boolean; extra?: React.ReactNode }) {
  const toast = useToast()
  const [on, setOn] = useState(initial)
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 py-4 first:border-t-0">
      <div className="min-w-56 flex-1"><b className="font-semibold">{title}</b><p className="text-ink-muted">{text}</p></div>
      {extra}
      <Switch checked={on} onChange={(v) => { setOn(v); toast.show(`${title} ${v ? 'diaktifkan' : 'dinonaktifkan'}`) }} label={title} />
    </div>
  )
}
export function HostingKeamanan() {
  const id = useId()
  const api = useApi()
  const toast = useToast()
  const { loading } = useAsync(() => api.getHosting(id), [api, id])
  const [busy, setBusy] = useState(false)
  if (loading) return <><HostingHeader id={id} /></>
  return (
    <>
      <HostingHeader id={id} />
      <PageHeader title="Keamanan" description="Lindungi website dari gangguan dan kehilangan data." />
      <Card aria-label="Pengaturan keamanan">
        <SecurityRow title="SSL gratis" text="Sertifikat aktif sampai 2 Mar 2027 dan diperpanjang otomatis." initial />
        <SecurityRow title="Perlindungan malware" text="Pindai file website setiap malam dan karantina file mencurigakan." initial />
        <SecurityRow title="Firewall aplikasi web" text="Blokir serangan umum seperti SQL injection dan brute force login." initial={false} />
        <SecurityRow title="Backup harian" text="Cadangan terakhir hari ini, 02.10 WIB. Disimpan 7 hari." initial
          extra={<Button size="sm" disabled={busy} onClick={() => { setBusy(true); setTimeout(() => { setBusy(false); toast.show('Backup selesai dibuat') }, 1500) }}>{busy ? 'Membuat backup…' : 'Buat backup sekarang'}</Button>} />
      </Card>
    </>
  )
}

export function HostingPengaturan() {
  const id = useId()
  const api = useApi()
  const toast = useToast()
  const { data: h } = useAsync(() => api.getHosting(id), [api, id])
  const [php, setPhp] = useState('8.3')
  const [tz, setTz] = useState('Asia/Jakarta')
  const [open, setOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  return (
    <>
      <HostingHeader id={id} />
      <PageHeader title="Pengaturan" description="Atur versi PHP dan zona waktu hosting ini." />
      <div className="flex flex-col gap-4">
        <Card aria-labelledby="umum-h">
          <CardHeader id="umum-h" title="Umum" />
          <form className="flex flex-col gap-4 border-t border-line p-5" onSubmit={(e) => { e.preventDefault(); toast.show('Pengaturan hosting tersimpan') }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="php" label="Versi PHP"><Select id="php" value={php} onChange={(e) => setPhp(e.target.value)}>{['8.1', '8.2', '8.3', '8.4'].map((v) => <option key={v}>{v}</option>)}</Select></Field>
              <Field id="tz" label="Zona waktu"><Select id="tz" value={tz} onChange={(e) => setTz(e.target.value)}>{['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'UTC'].map((v) => <option key={v}>{v}</option>)}</Select></Field>
            </div>
            <div><Button type="submit" variant="primary">Simpan pengaturan</Button></div>
          </form>
        </Card>
        <Card aria-labelledby="bahaya-h" className="border-critical-border">
          <CardHeader id="bahaya-h" title="Batalkan layanan" description="Website dan semua datanya dihapus setelah masa aktif berakhir." action={<Button variant="danger" onClick={() => setOpen(true)}><Server size={16} aria-hidden="true" />Batalkan layanan</Button>} />
        </Card>
      </div>
      <Dialog open={open} title="Batalkan layanan hosting?" onClose={() => { setOpen(false); setConfirmText('') }}
        footer={<><Button onClick={() => { setOpen(false); setConfirmText('') }}>Tidak jadi</Button><Button variant="danger" disabled={confirmText !== h?.domain} onClick={() => { setOpen(false); setConfirmText(''); toast.show('Permintaan pembatalan dicatat (contoh)', 'info') }}>Batalkan layanan</Button></>}>
        <div className="flex flex-col gap-3 pb-1">
          <p className="text-ink-secondary">Ketik <b className="text-ink">{h?.domain}</b> untuk memastikan kamu membatalkan layanan yang benar.</p>
          <Field id="konfirmasi" label="Nama domain"><TextInput id="konfirmasi" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} /></Field>
        </div>
      </Dialog>
    </>
  )
}
