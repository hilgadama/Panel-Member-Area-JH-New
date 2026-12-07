import { Archive, ChevronRight, FileText, Folder, Mail, Server, Upload } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { BackupItem, DatabaseItem, FtpAccount } from '../api/types'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { ResourcePage } from '../components/resource/ResourcePage'
import { Badge } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { UnderlineTabs } from '../components/ui/Tabs'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { Switch } from '../components/ui/Switch'
import { useToast } from '../components/ui/Toast'
import { formatTanggal } from '../lib/format'
import { MailboxesPage } from './menu'
import { HostingSites } from './HostingSites'


const useId = () => useParams().id ?? ''

export function HostingAplikasi() {
  const id = useId()
  return <HostingSites key={id} hostingId={id} />
}

export function HostingBackup() {
  const id = useId()
  const api = useApi()
  const { version } = useApiContext()
  const [target, setTarget] = useState<BackupItem | null>(null)
  const [scope, setScope] = useState<'website' | 'database' | 'email'>('website')
  const toast = useToast()
  return (
    <>
      <UnderlineTabs label="Jenis backup" value={scope} onChange={(v) => setScope(v as typeof scope)} tabs={[{ id: 'website', label: 'Website' }, { id: 'database', label: 'Database' }, { id: 'email', label: 'Email' }]} />
      <ResourcePage<BackupItem>
        key={scope}
        title="Backup" description="Cadangan website, database, dan email. Backup otomatis dibuat setiap malam dan disimpan 7 hari."
        load={async () => (await api.listBackups(id)).filter((b) => (b.scope ?? 'website') === scope)} deps={[api, id, scope]} revalidateKey={version}
        headerActions={<Button variant="primary" onClick={async () => { await api.createBackup(id); toast.show('Backup manual dibuat') }}><Archive size={16} aria-hidden="true" />Buat backup sekarang</Button>}
        empty={{ kind: 'kosong', title: 'Belum ada backup', text: 'Backup pertama dibuat otomatis malam ini.' }}
        columns={[
          { header: 'Dibuat', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="tabular-nums">{formatTanggal(r.createdAt.slice(0, 10))}, {r.createdAt.slice(11, 16).replace(':', '.')} WIB</span> },
          { header: 'Jenis', cell: (r) => <Badge tone={r.kind === 'manual' ? 'brand' : 'neutral'}>{r.kind === 'manual' ? 'Manual' : 'Otomatis'}</Badge> },
          { header: 'Ukuran', cell: (r) => <span className="tabular-nums">{r.sizeMb} MB</span> },
        ]}
        actions={(r) => <Button size="sm" variant="secondary" aria-label={`Pulihkan backup ${formatTanggal(r.createdAt.slice(0, 10))}`} onClick={() => setTarget(r)}>Pulihkan</Button>}
        after={
          <Dialog open={!!target} title="Pulihkan backup?" onClose={() => setTarget(null)}
            footer={<><Button variant="ghost" onClick={() => setTarget(null)}>Batal</Button><Button variant="primary" onClick={async () => { if (target) await api.restoreBackup(id, target.id); setTarget(null); toast.show('Backup dipulihkan') }}>Pulihkan backup</Button></>}>
            <p className="text-ink-secondary">File dan database hosting ini dikembalikan ke kondisi saat backup dibuat. Perubahan sesudahnya hilang.</p>
          </Dialog>
        }
      />
    </>
  )
}

export function HostingDatabase() {
  const id = useId()
  const api = useApi()
  const toast = useToast()
  return (
    <>
      <ResourcePage<DatabaseItem>
        title="Database" description="Database yang dipakai website dan aplikasimu."
        load={() => api.listDatabases(id)} deps={[api, id]}
        headerActions={<Button variant="secondary" onClick={() => toast.show('phpMyAdmin dibuka (contoh)')}>Buka phpMyAdmin</Button>}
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
  return (
    <>
      <Banner tone="info" icon={<Mail size={18} aria-hidden="true" />} title="Domain harus terverifikasi">Akun email baru hanya bisa dibuat untuk domain yang sudah diverifikasi lewat DNS.</Banner>
      <MailboxesPage />
    </>
  )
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
      <ResourcePage<Entry>
        title="File manager" description="Root hosting: seluruh folder dan file di hosting ini."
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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 row-line px-5 py-4">
      <div className="min-w-56 flex-1"><b className="font-semibold">{title}</b><p className="text-ink-muted">{text}</p></div>
      {extra}
      <Switch checked={on} onChange={(v) => { setOn(v); toast.show(`${title} ${v ? 'diaktifkan' : 'dinonaktifkan'}`) }} label={title} />
    </div>
  )
}
export function HostingKeamanan() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  return (
    <>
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
  const [tz, setTz] = useState('Asia/Jakarta')
  const [open, setOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  return (
    <>
      <PageHeader title="Pengaturan" description="Atur zona waktu dan kelola layanan hosting ini." />
      <div className="flex flex-col gap-4">
        <Card aria-labelledby="umum-h">
          <CardHeader id="umum-h" title="Umum" />
          <form className="flex flex-col gap-4 border-t border-line p-5" onSubmit={(e) => { e.preventDefault(); toast.show('Pengaturan hosting tersimpan') }}>
            <div className="grid gap-4 sm:grid-cols-2">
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
