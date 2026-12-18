import { Database, ExternalLink, KeyRound, Link2, Link2Off, MoreHorizontal, Plus, Power, RefreshCw, Search, Terminal, Trash2, Wrench, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, Select, TextInput } from '../components/ui/Field'
import { IconButton } from '../components/ui/IconButton'
import { UnderlineTabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { cn } from '../components/ui/cn'
import { Row } from './hostingOverview'

/** Halaman Database hosting: MySQL dan PostgreSQL, masing-masing tiga tab (Daftar Database, User dan Akses, Konfigurasi).
 *  PostgreSQL harus diaktifkan dulu sebelum tab-tabnya muncul. Data contoh disimpan di state halaman. */

type Engine = 'mysql' | 'postgresql'
type Db = { id: string; name: string; sizeMb: number; status: 'aktif' | 'perlu-perbaikan' }
type DbUser = { id: string; username: string; host: string; dbs: string[] }
type Param = { id: string; key: string; value: string }

const PREFIX = 'tokobatik_'
const IP = '103.150.197.24'
const SEGMEN = ['bg-brand-500', 'bg-info', 'bg-warning', 'bg-success']

const ENGINE: Record<Engine, {
  name: string; port: number; privileges: string[]; params: { key: string; value: string; hint: string }[]
  dbs: Db[]; users: DbUser[]
}> = {
  mysql: {
    name: 'MySQL', port: 3306,
    privileges: ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'DROP', 'ALTER', 'INDEX', 'REFERENCES', 'LOCK TABLES'],
    params: [
      { key: 'max_connections', value: '150', hint: 'Jumlah koneksi bersamaan' },
      { key: 'max_allowed_packet', value: '64M', hint: 'Ukuran maksimal satu kiriman data' },
      { key: 'wait_timeout', value: '28800', hint: 'Detik sebelum koneksi diam ditutup' },
      { key: 'innodb_buffer_pool_size', value: '256M', hint: 'Memori untuk cache tabel InnoDB' },
      { key: 'character_set_server', value: 'utf8mb4', hint: 'Set karakter bawaan' },
      { key: 'time_zone', value: '+07:00', hint: 'Zona waktu server database' },
      { key: 'sql_mode', value: 'STRICT_TRANS_TABLES', hint: 'Aturan validasi query' },
    ],
    dbs: [
      { id: 'm1', name: 'tokobatik_wp', sizeMb: 120, status: 'aktif' },
      { id: 'm2', name: 'tokobatik_shop', sizeMb: 48, status: 'aktif' },
      { id: 'm3', name: 'tokobatik_staging', sizeMb: 12, status: 'perlu-perbaikan' },
    ],
    users: [
      { id: 'u1', username: 'tokobatik_wpuser', host: 'localhost', dbs: ['tokobatik_wp'] },
      { id: 'u2', username: 'tokobatik_shop', host: 'localhost', dbs: ['tokobatik_shop', 'tokobatik_staging'] },
      { id: 'u3', username: 'tokobatik_dev', host: '%', dbs: [] },
    ],
  },
  postgresql: {
    name: 'PostgreSQL', port: 5432,
    privileges: ['CONNECT', 'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'TEMPORARY', 'TRUNCATE'],
    params: [
      { key: 'max_connections', value: '100', hint: 'Jumlah koneksi bersamaan' },
      { key: 'shared_buffers', value: '128MB', hint: 'Memori bersama untuk cache data' },
      { key: 'work_mem', value: '4MB', hint: 'Memori per operasi sort dan join' },
      { key: 'maintenance_work_mem', value: '64MB', hint: 'Memori untuk VACUUM dan pembuatan index' },
      { key: 'statement_timeout', value: '0', hint: 'Batas waktu query dalam ms (0 = tanpa batas)' },
      { key: 'timezone', value: 'Asia/Jakarta', hint: 'Zona waktu server database' },
    ],
    dbs: [{ id: 'p1', name: 'tokobatik_api', sizeMb: 45, status: 'aktif' }],
    users: [{ id: 'pu1', username: 'tokobatik_api', host: 'localhost', dbs: ['tokobatik_api'] }],
  },
}

const itemCls = 'flex w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-ink transition-colors hover:bg-brand-500/10 motion-reduce:transition-none'
function Item({ icon: Icon, children, onClick, danger }: { icon: LucideIcon; children: string; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className={cn(itemCls, danger && 'text-critical')}>
      <Icon size={16} aria-hidden="true" className={danger ? 'text-critical' : 'text-ink-muted'} />{children}
    </button>
  )
}

/** Tombol titik tiga dengan isi menu. */
function Dots({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  return (
    <Dropdown label={label} trigger={<MoreHorizontal size={16} aria-hidden="true" />} panelClassName="min-w-56"
      triggerClassName="size-10 justify-center rounded-sm border border-line-2 bg-surface px-0 shadow-item hover:bg-surface-subtle">
      {children}
    </Dropdown>
  )
}

const sizeLabel = (mb: number) => (mb >= 1024 ? `${(mb / 1024).toFixed(1).replace('.', ',')} GB` : `${mb} MB`)

export function HostingMysql() {
  return <DatabaseEngine engine="mysql" />
}

const AKTIF_LANGKAH = ['Menyiapkan server PostgreSQL…', 'Membuat user dan database bawaan…', 'Hampir selesai, mengecek koneksi…']

export function HostingPostgres() {
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pct, setPct] = useState(0)
  const toast = useToast()
  useEffect(() => {
    if (!busy) return
    const t = setInterval(() => setPct((p) => Math.min(100, p + 4)), 90)
    return () => clearInterval(t)
  }, [busy])
  useEffect(() => {
    if (pct < 100) return
    const t = setTimeout(() => { setOn(true); setBusy(false); toast.show('PostgreSQL berhasil diaktifkan') }, 350)
    return () => clearTimeout(t)
  }, [pct, toast])
  if (on) return <DatabaseEngine engine="postgresql" />
  const langkah = AKTIF_LANGKAH[Math.min(AKTIF_LANGKAH.length - 1, Math.floor(pct / 34))]
  return (
    <>
      <PageHeader title="PostgreSQL" description="Database relasional untuk aplikasi seperti Django, Laravel, atau Node.js yang membutuhkan PostgreSQL." />
      <Card className="fade-up">
        {busy ? (
          <div className="flex flex-col items-center gap-5 px-6 py-12 text-center" role="status" aria-label="Mengaktifkan PostgreSQL">
            <span className="relative grid size-16 place-items-center">
              <span className="absolute inset-0 rounded-pill border-4 border-hover" />
              <span className="absolute inset-0 rounded-pill border-4 border-transparent border-t-brand-500 motion-safe:animate-spin" />
              <Database size={24} aria-hidden="true" className="text-brand-500 motion-safe:animate-pulse" />
            </span>
            <div className="flex w-full max-w-sm flex-col gap-2">
              <h2 className="text-title font-semibold">Mengaktifkan PostgreSQL…</h2>
              <p className="text-ink-muted" aria-live="polite">{langkah}</p>
              <div role="progressbar" aria-label="Kemajuan aktivasi" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-pill bg-hover">
                <div className="h-full rounded-pill bg-brand-500 transition-[width] duration-150 ease-linear motion-reduce:transition-none" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
            <span className="grid size-14 place-items-center rounded-pill bg-info-subtle text-info"><Database size={26} aria-hidden="true" /></span>
            <div className="flex max-w-xl flex-col gap-1">
              <h2 className="text-title font-semibold">Siap pakai PostgreSQL di hosting ini</h2>
              <p className="text-ink-muted text-pretty">Aktifkan sekarang untuk membuat database, user, dan mengatur konfigurasinya. Gratis dan bisa dipakai bersama MySQL.</p>
            </div>
            <Button variant="primary" onClick={() => { setPct(0); setBusy(true) }}>
              <Power size={16} aria-hidden="true" />Aktifkan PostgreSQL
            </Button>
          </div>
        )}
      </Card>
    </>
  )
}

function DatabaseEngine({ engine }: { engine: Engine }) {
  const cfg = ENGINE[engine]
  const [tab, setTab] = useState('list')
  const [dbs, setDbs] = useState(cfg.dbs)
  const [users, setUsers] = useState(cfg.users)
  return (
    <>
      <PageHeader title={cfg.name} description={engine === 'mysql' ? 'Database MySQL untuk WordPress dan sebagian besar aplikasi PHP.' : 'Database PostgreSQL untuk aplikasi yang membutuhkannya.'} />
      <div className="mb-4">
        <UnderlineTabs label={`Menu ${cfg.name}`} value={tab} onChange={setTab}
          tabs={[{ id: 'list', label: 'Daftar Database', count: dbs.length }, { id: 'user', label: 'User dan Akses', count: users.length }, { id: 'config', label: 'Konfigurasi' }]} />
      </div>
      {tab === 'list' && <DbList engine={engine} dbs={dbs} setDbs={setDbs} users={users} setUsers={setUsers} />}
      {tab === 'user' && <UserList engine={engine} dbs={dbs} users={users} setUsers={setUsers} />}
      {tab === 'config' && <Config key={engine} engine={engine} />}
    </>
  )
}

/* ---------- Daftar Database ---------- */

function DbList({ engine, dbs, setDbs, users, setUsers }: { engine: Engine; dbs: Db[]; setDbs: (d: Db[]) => void; users: DbUser[]; setUsers: (u: DbUser[]) => void }) {
  const cfg = ENGINE[engine]
  const toast = useToast()
  const [create, setCreate] = useState(false)
  const [name, setName] = useState('')
  const [err, setErr] = useState('')
  const [detail, setDetail] = useState<Db | 'umum' | null>(null)
  const [remove, setRemove] = useState<Db | null>(null)
  const [remote, setRemote] = useState(false)
  const [q, setQ] = useState('')
  const [hosts, setHosts] = useState<string[]>(['36.72.18.40'])
  const usedMb = dbs.reduce((a, d) => a + d.sizeMb, 0)
  const shown = dbs.filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase()))
  const linked = (d: Db) => users.filter((u) => u.dbs.includes(d.name))

  const submit = () => {
    const n = name.trim().toLowerCase()
    if (!/^[a-z0-9_]+$/.test(n)) return setErr('Pakai huruf kecil, angka, atau garis bawah saja.')
    if (dbs.some((d) => d.name === PREFIX + n)) return setErr('Nama ini sudah dipakai.')
    setDbs([{ id: `${engine}-${Date.now()}`, name: PREFIX + n, sizeMb: 0, status: 'aktif' }, ...dbs])
    toast.show(`Database ${PREFIX + n} berhasil dibuat`)
    setCreate(false)
  }

  return (
    <>
      <Card className="mb-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2"><b className="text-display-mobile font-bold tabular-nums tracking-tight">{sizeLabel(usedMb)}</b><span className="text-ink-muted">dipakai {dbs.length} database</span></p>
            <p className="mt-0.5 text-caption text-ink-muted">Berbagi ruang disk dengan file website di hosting ini.</p>
            {usedMb > 0 && (
              <div role="img" aria-label={`Perbandingan ukuran database ${cfg.name}`} className="mt-3 flex h-3 w-full max-w-xs gap-0.5">
                {dbs.filter((d) => d.sizeMb > 0).map((d, i) => (
                  <span key={d.id} tabIndex={0} className={cn('group relative h-full min-w-1 outline-none first:rounded-l-pill last:rounded-r-pill hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ink', SEGMEN[i % SEGMEN.length])} style={{ width: `${(d.sizeMb / usedMb) * 100}%` }}>
                    <span role="tooltip" className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-card-dark px-2.5 py-1.5 text-caption text-on-card-dark opacity-0 shadow-raised transition-opacity duration-100 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100">
                      <b className="font-mono font-semibold">{d.name}</b><span className="ml-2 tabular-nums opacity-80">{sizeLabel(d.sizeMb)}</span>
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {engine === 'mysql'
              ? <Button onClick={() => toast.show('phpMyAdmin dibuka di tab baru (contoh)')}>Buka phpMyAdmin<ExternalLink size={15} aria-hidden="true" /></Button>
              : <Button onClick={() => setDetail('umum')}><Link2 size={16} aria-hidden="true" />Koneksi Database</Button>}
            <Button variant="primary" onClick={() => { setName(''); setErr(''); setCreate(true) }}><Plus size={16} strokeWidth={2.2} aria-hidden="true" />Buat Database</Button>
            <Dots label={`Menu lain ${cfg.name}`}>
              {(close) => (
                <>
                  <Item icon={Link2} onClick={() => { close(); setRemote(true) }}>Remote database</Item>
                  <Item icon={Terminal} onClick={() => { close(); toast.show(`Terminal ${cfg.name} dibuka di tab baru (contoh)`) }}>Terminal</Item>
                </>
              )}
            </Dots>
          </div>
        </div>
      </Card>

      {dbs.length > 0 && (
        <div className="mb-4 flex h-10 max-w-sm items-center gap-2 rounded-pill border border-line bg-surface px-4 focus-within:border-brand-500">
          <Search size={16} aria-hidden="true" className="text-ink-muted" />
          <label htmlFor={`cari-db-${engine}`} className="sr-only">Cari database</label>
          <input id={`cari-db-${engine}`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari database…" className="min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted" />
        </div>
      )}

      {dbs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-2 bg-surface px-6 py-12 text-center">
          <h2 className="text-title font-semibold">Belum ada database</h2>
          <p className="mt-1 text-ink-muted">Buat database pertamamu untuk website atau aplikasi.</p>
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-2 bg-surface px-6 py-10 text-center">
          <h2 className="text-title font-semibold">Database tidak ditemukan</h2>
          <p className="mt-1 text-ink-muted">Coba kata kunci lain, atau hapus pencarian untuk melihat semua database.</p>
        </div>
      ) : (
        <DataList label={`Daftar database ${cfg.name}`} rows={shown} actionsWidth="9rem"
          columns={[
            { header: 'Nama', width: 'minmax(0,2fr)', primary: true, cell: (d) => <span className="font-mono text-mono">{d.name}</span> },
            { header: 'Ukuran', cell: (d) => <span className="tabular-nums">{sizeLabel(d.sizeMb)}</span> },
            { header: 'Status', cell: (d) => (d.status === 'aktif' ? <Badge tone="ok" dot>Aktif</Badge> : <Badge tone="warn" dot>Perlu diperbaiki</Badge>) },
          ]}
          actions={(d) => (
            <>
              <Button size="sm" onClick={() => setDetail(d)} aria-label={`Detail ${d.name}`}>Detail</Button>
              <Dropdown label={`Menu ${d.name}`} trigger={<MoreHorizontal size={16} aria-hidden="true" />} panelClassName="min-w-56"
                triggerClassName="size-8 justify-center rounded-xs border border-line-2 bg-surface px-0 shadow-item hover:bg-surface-subtle">
                {(close) => (
                  <>
                    <Item icon={Wrench} onClick={() => { close(); setDbs(dbs.map((x) => (x.id === d.id ? { ...x, status: 'aktif' } : x))); toast.show(`Database ${d.name} selesai diperbaiki`) }}>Perbaiki database</Item>
                    {linked(d).length > 0 && (
                      <Item icon={Link2Off} onClick={() => { close(); setUsers(users.map((u) => ({ ...u, dbs: u.dbs.filter((n) => n !== d.name) }))); toast.show(`Semua user diputus dari ${d.name}`) }}>Putuskan koneksi</Item>
                    )}
                    <Item icon={Trash2} danger onClick={() => { close(); setRemove(d) }}>Hapus database</Item>
                  </>
                )}
              </Dropdown>
            </>
          )} />
      )}

      <Dialog open={create} title={`Buat database ${cfg.name}`} onClose={() => setCreate(false)}
        footer={<><Button variant="ghost" onClick={() => setCreate(false)}>Batal</Button><Button variant="primary" onClick={submit}>Buat Database</Button></>}>
        <form className="pb-1" onSubmit={(e) => { e.preventDefault(); submit() }}>
          <Field id="db-name" label="Nama database" error={err} hint={`Nama lengkap: ${PREFIX}${name.trim().toLowerCase() || 'nama'}`}>
            <div className="flex items-stretch">
              <span className="flex items-center rounded-l-pill border border-r-0 border-line bg-surface-subtle px-3 font-mono text-mono text-ink-muted">{PREFIX}</span>
              <TextInput id="db-name" className="rounded-l-none" value={name} invalid={!!err} placeholder="toko_utama" onChange={(e) => { setName(e.target.value); setErr('') }} />
            </div>
          </Field>
        </form>
      </Dialog>

      <ConnectionDialog engine={engine} db={detail === 'umum' ? null : detail} open={detail !== null} remoteHosts={hosts} onClose={() => setDetail(null)}
        user={detail && detail !== 'umum' ? linked(detail)[0]?.username : undefined} />

      <RemoteDialog engine={engine} open={remote} hosts={hosts} setHosts={setHosts} onClose={() => setRemote(false)} />

      <Dialog open={!!remove} title={`Hapus database ${remove?.name ?? ''}?`} onClose={() => setRemove(null)}
        footer={<><Button variant="ghost" onClick={() => setRemove(null)}>Batal</Button><Button variant="danger" onClick={() => { if (!remove) return; setDbs(dbs.filter((x) => x.id !== remove.id)); setUsers(users.map((u) => ({ ...u, dbs: u.dbs.filter((n) => n !== remove.name) }))); toast.show(`Database ${remove.name} dihapus`); setRemove(null) }}>Hapus database</Button></>}>
        <p className="text-ink-secondary">Semua tabel dan data di dalamnya ikut terhapus dan tidak bisa dikembalikan. User yang terhubung akan diputus.</p>
      </Dialog>
    </>
  )
}

/** Informasi koneksi: dari hosting ini (localhost) dan dari luar (remote). */
function ConnectionDialog({ engine, db, user, open, remoteHosts, onClose }: { engine: Engine; db: Db | null; user?: string; open: boolean; remoteHosts: string[]; onClose: () => void }) {
  const cfg = ENGINE[engine]
  return (
    <Dialog open={open} title={db ? `Koneksi ${db.name}` : `Koneksi ${cfg.name}`} description="Pakai data ini di file konfigurasi aplikasimu." onClose={onClose}
      footer={<Button onClick={onClose}>Tutup</Button>}>
      <div className="-mx-5 flex flex-col gap-4 pb-1">
        <section aria-label="Koneksi internal">
          <h3 className="px-5 pb-1 font-semibold">Internal <span className="font-normal text-ink-muted">(dari website di hosting ini)</span></h3>
          <Row label="Host" value="localhost" copy />
          <Row label="Port" value={String(cfg.port)} copy />
          {db && <Row label="Nama database" value={db.name} copy />}
          <Row label="Username" value={user ?? 'Hubungkan user dulu'} copy={!!user} />
        </section>
        <section aria-label="Koneksi remote">
          <h3 className="px-5 pb-1 font-semibold">Remote <span className="font-normal text-ink-muted">(dari komputer atau server lain)</span></h3>
          <Row label="Host" value={IP} copy />
          <Row label="Port" value={String(cfg.port)} copy />
          <Row label="IP yang diizinkan" value={remoteHosts.length ? remoteHosts.join('\n') : 'Belum ada'} />
        </section>
      </div>
    </Dialog>
  )
}

/** Daftar IP yang boleh mengakses database dari luar hosting. */
function RemoteDialog({ engine, open, hosts, setHosts, onClose }: { engine: Engine; open: boolean; hosts: string[]; setHosts: (h: string[]) => void; onClose: () => void }) {
  const [ip, setIp] = useState('')
  const [err, setErr] = useState('')
  const toast = useToast()
  const add = () => {
    const v = ip.trim()
    if (!/^(\d{1,3}\.){3}(\d{1,3}|%)$/.test(v)) return setErr('Tulis alamat IP seperti 36.72.18.40 atau 36.72.18.%')
    if (hosts.includes(v)) return setErr('IP ini sudah ada.')
    setHosts([...hosts, v]); setIp(''); toast.show(`IP ${v} diizinkan`)
  }
  return (
    <Dialog open={open} title="Remote database" description={`Izinkan komputer atau server lain mengakses ${ENGINE[engine].name} di hosting ini. Tambahkan hanya IP yang kamu percaya.`} onClose={onClose}
      footer={<Button onClick={onClose}>Selesai</Button>}>
      <div className="flex flex-col gap-4 pb-1">
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); add() }}>
          <Field id="remote-ip" label="Alamat IP" error={err} className="flex-1">
            <TextInput id="remote-ip" value={ip} invalid={!!err} placeholder="36.72.18.40" onChange={(e) => { setIp(e.target.value); setErr('') }} />
          </Field>
          <Button type="submit" className={err ? 'mb-6' : ''}>Tambah</Button>
        </form>
        <ul aria-label="IP yang diizinkan" className="flex flex-col rounded-md border border-line">
          {hosts.length === 0 && <li className="px-4 py-3 text-ink-muted">Belum ada IP. Database hanya bisa diakses dari hosting ini.</li>}
          {hosts.map((h) => (
            <li key={h} className="row-line flex items-center justify-between gap-3 px-4 py-2">
              <span className="font-mono text-mono">{h}</span>
              <IconButton icon={X} size="sm" label={`Hapus IP ${h}`} onClick={() => { setHosts(hosts.filter((x) => x !== h)); toast.show(`IP ${h} dihapus`) }} />
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  )
}

/* ---------- User dan Akses ---------- */

function UserList({ engine, dbs, users, setUsers }: { engine: Engine; dbs: Db[]; users: DbUser[]; setUsers: (u: DbUser[]) => void }) {
  const cfg = ENGINE[engine]
  const toast = useToast()
  const [add, setAdd] = useState(false)
  const [connect, setConnect] = useState<DbUser | null>(null)
  const [pass, setPass] = useState<DbUser | null>(null)
  const [remove, setRemove] = useState<DbUser | null>(null)
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-muted">User dipakai aplikasi untuk masuk ke database. Hubungkan user ke database dan atur hak aksesnya.</p>
        <Button variant="primary" onClick={() => setAdd(true)}><Plus size={16} strokeWidth={2.2} aria-hidden="true" />Tambah User</Button>
      </div>
      <DataList label={`User ${cfg.name}`} rows={users} actionsWidth="10rem"
        columns={[
          { header: 'Username', width: 'minmax(0,1.4fr)', primary: true, cell: (u) => <span className="font-mono text-mono">{u.username}</span> },
          { header: 'Host', width: 'minmax(0,0.8fr)', cell: (u) => <span className="font-mono text-mono-sm text-ink-secondary">{u.host === '%' ? '% (semua host)' : u.host}</span> },
          { header: 'Database', width: 'minmax(0,1.6fr)', cell: (u) => (u.dbs.length
            ? <span className="flex flex-wrap gap-1">{u.dbs.map((d) => <Badge key={d}>{d}</Badge>)}</span>
            : <span className="text-ink-muted">Belum terhubung</span>) },
        ]}
        actions={(u) => (
          <>
            <Button size="sm" onClick={() => setConnect(u)} aria-label={`Hubungkan ${u.username}`}>Hubungkan</Button>
            <Dropdown label={`Menu ${u.username}`} trigger={<MoreHorizontal size={16} aria-hidden="true" />} panelClassName="min-w-56"
              triggerClassName="size-8 justify-center rounded-xs border border-line-2 bg-surface px-0 shadow-item hover:bg-surface-subtle">
              {(close) => (
                <>
                  <Item icon={KeyRound} onClick={() => { close(); setPass(u) }}>Ubah password</Item>
                  {u.dbs.length > 0 && <Item icon={Link2Off} onClick={() => { close(); setUsers(users.map((x) => (x.id === u.id ? { ...x, dbs: [] } : x))); toast.show(`${u.username} diputus dari semua database`) }}>Putuskan koneksi</Item>}
                  <Item icon={Trash2} danger onClick={() => { close(); setRemove(u) }}>Hapus user</Item>
                </>
              )}
            </Dropdown>
          </>
        )} />

      {add && <AddUserDialog engine={engine} users={users} onClose={() => setAdd(false)} onAdd={(u) => { setUsers([u, ...users]); toast.show(`User ${u.username} berhasil dibuat`); setAdd(false) }} />}
      {connect && <ConnectDialog engine={engine} user={connect} users={users} dbs={dbs} onClose={() => setConnect(null)}
        onConnect={(userId, db, privs) => { setUsers(users.map((x) => (x.id === userId && !x.dbs.includes(db) ? { ...x, dbs: [...x.dbs, db] } : x))); toast.show(`${users.find((x) => x.id === userId)?.username} terhubung ke ${db} (${privs})`); setConnect(null) }} />}
      {pass && <PasswordDialog user={pass} onClose={() => setPass(null)} onSave={() => { toast.show(`Password ${pass.username} diubah`); setPass(null) }} />}
      <Dialog open={!!remove} title={`Hapus user ${remove?.username ?? ''}?`} onClose={() => setRemove(null)}
        footer={<><Button variant="ghost" onClick={() => setRemove(null)}>Batal</Button><Button variant="danger" onClick={() => { if (!remove) return; setUsers(users.filter((x) => x.id !== remove.id)); toast.show(`User ${remove.username} dihapus`); setRemove(null) }}>Hapus user</Button></>}>
        <p className="text-ink-secondary">Aplikasi yang memakai user ini tidak bisa lagi masuk ke database. Databasenya sendiri tidak ikut terhapus.</p>
      </Dialog>
    </>
  )
}

const genPassword = () => Array.from({ length: 16 }, () => 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#%'[Math.floor(Math.random() * 59)]).join('')

function AddUserDialog({ engine, users, onClose, onAdd }: { engine: Engine; users: DbUser[]; onClose: () => void; onAdd: (u: DbUser) => void }) {
  const [name, setName] = useState('')
  const [pw, setPw] = useState('')
  const [host, setHost] = useState('localhost')
  const [err, setErr] = useState<{ name?: string; pw?: string }>({})
  const submit = () => {
    const n = name.trim().toLowerCase()
    const e: typeof err = {}
    if (!/^[a-z0-9_]+$/.test(n)) e.name = 'Pakai huruf kecil, angka, atau garis bawah saja.'
    else if (users.some((u) => u.username === PREFIX + n)) e.name = 'Username ini sudah dipakai.'
    if (pw.length < 8) e.pw = 'Password minimal 8 karakter.'
    setErr(e)
    if (Object.keys(e).length) return
    onAdd({ id: `${engine}-u-${Date.now()}`, username: PREFIX + n, host, dbs: [] })
  }
  return (
    <Dialog open title="Tambah user database" onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={submit}>Tambah User</Button></>}>
      <form className="flex flex-col gap-4 pb-1" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <Field id="u-name" label="Username" error={err.name} hint={`Username lengkap: ${PREFIX}${name.trim().toLowerCase() || 'nama'}`}>
          <TextInput id="u-name" value={name} invalid={!!err.name} placeholder="app" onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field id="u-pass" label="Password" error={err.pw} hint="Minimal 8 karakter. Simpan di tempat aman.">
          <div className="flex gap-2">
            <TextInput id="u-pass" value={pw} invalid={!!err.pw} className="font-mono" onChange={(e) => setPw(e.target.value)} />
            <Button onClick={() => setPw(genPassword())}><RefreshCw size={15} aria-hidden="true" />Buat acak</Button>
          </div>
        </Field>
        <Field id="u-host" label="Boleh masuk dari" hint="Pilih semua host hanya bila aplikasi di luar hosting ini perlu akses.">
          <Select id="u-host" value={host} onChange={(e) => setHost(e.target.value)}>
            <option value="localhost">localhost (hanya dari hosting ini)</option>
            <option value="%">% (semua host)</option>
          </Select>
        </Field>
      </form>
    </Dialog>
  )
}

function ConnectDialog({ engine, user, users, dbs, onClose, onConnect }: { engine: Engine; user: DbUser; users: DbUser[]; dbs: Db[]; onClose: () => void; onConnect: (userId: string, db: string, privs: string) => void }) {
  const all = ENGINE[engine].privileges
  const [userId, setUserId] = useState(user.id)
  const [db, setDb] = useState(dbs[0]?.name ?? '')
  const [privs, setPrivs] = useState<string[]>(all)
  const toggle = (p: string) => setPrivs(privs.includes(p) ? privs.filter((x) => x !== p) : [...privs, p])
  const allOn = privs.length === all.length
  return (
    <Dialog open title="Hubungkan user ke database" description="User hanya bisa mengakses database yang sudah dihubungkan." onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" disabled={!db || privs.length === 0} onClick={() => onConnect(userId, db, allOn ? 'semua hak akses' : `${privs.length} hak akses`)}>Hubungkan</Button></>}>
      <div className="flex flex-col gap-4 pb-1">
        <Field id="c-user" label="Username">
          <Select id="c-user" value={userId} onChange={(e) => setUserId(e.target.value)}>{users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}</Select>
        </Field>
        <Field id="c-db" label="Database" hint={dbs.length ? undefined : 'Buat database dulu di tab Daftar Database.'}>
          <Select id="c-db" value={db} onChange={(e) => setDb(e.target.value)}>{dbs.map((d) => <option key={d.id}>{d.name}</option>)}</Select>
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-label font-semibold">Hak akses (privileges)</legend>
          <label className="flex cursor-pointer items-center gap-2.5 font-semibold">
            <input type="checkbox" checked={allOn} onChange={() => setPrivs(allOn ? [] : all)} className="size-4 accent-brand-500" />Semua hak akses
          </label>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-md border border-line p-3">
            {all.map((p) => (
              <label key={p} className="flex cursor-pointer items-center gap-2.5 font-mono text-mono-sm">
                <input type="checkbox" checked={privs.includes(p)} onChange={() => toggle(p)} className="size-4 accent-brand-500" />{p}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </Dialog>
  )
}

function PasswordDialog({ user, onClose, onSave }: { user: DbUser; onClose: () => void; onSave: () => void }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  return (
    <Dialog open title={`Ubah password ${user.username}`} description="Perbarui juga password di file konfigurasi aplikasi yang memakai user ini." onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={() => (pw.length < 8 ? setErr('Password minimal 8 karakter.') : onSave())}>Simpan Password</Button></>}>
      <div className="pb-1">
        <Field id="p-new" label="Password baru" error={err}>
          <div className="flex gap-2">
            <TextInput id="p-new" value={pw} invalid={!!err} className="font-mono" onChange={(e) => { setPw(e.target.value); setErr('') }} />
            <Button onClick={() => { setPw(genPassword()); setErr('') }}><RefreshCw size={15} aria-hidden="true" />Buat acak</Button>
          </div>
        </Field>
      </div>
    </Dialog>
  )
}

/* ---------- Konfigurasi ---------- */

function Config({ engine }: { engine: Engine }) {
  const cfg = ENGINE[engine]
  const toast = useToast()
  const initial = (): Param[] => cfg.params.map((p, i) => ({ id: `p${i}`, key: p.key, value: p.value }))
  const [saved, setSaved] = useState<Param[]>(initial)
  const [rows, setRows] = useState<Param[]>(saved)
  const dirty = JSON.stringify(rows) !== JSON.stringify(saved)
  const used = rows.map((r) => r.key)
  const hint = (k: string) => cfg.params.find((p) => p.key === k)?.hint
  const set = (id: string, patch: Partial<Param>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  const free = cfg.params.filter((p) => !used.includes(p.key))
  return (
    <Card aria-labelledby="cfg-h" className="fade-up">
      <CardHeader id="cfg-h" title={`Parameter ${cfg.name}`} description="Ubah hanya bila kamu tahu dampaknya. Perubahan berlaku setelah disimpan dan layanan dimuat ulang otomatis." />
      <div className="border-t border-line">
        <div className="hidden gap-3 px-5 pb-2 pt-3 text-caption-strong font-semibold text-ink-muted md:grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_2rem]">
          <span>Parameter</span><span>Value</span><span className="sr-only">Hapus</span>
        </div>
        {rows.map((r) => (
          <div key={r.id} className="row-line grid gap-2 px-5 py-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_2rem] md:items-start md:gap-3">
            <div className="flex flex-col gap-1">
              <Select aria-label="Parameter" value={r.key} className="font-mono" onChange={(e) => set(r.id, { key: e.target.value })}>
                {cfg.params.filter((p) => p.key === r.key || !used.includes(p.key)).map((p) => <option key={p.key}>{p.key}</option>)}
              </Select>
              {hint(r.key) && <span className="text-caption text-ink-muted">{hint(r.key)}</span>}
            </div>
            <TextInput aria-label={`Value ${r.key}`} value={r.value} className="font-mono" onChange={(e) => set(r.id, { value: e.target.value })} />
            <IconButton icon={Trash2} size="sm" label={`Hapus parameter ${r.key}`} className="md:mt-1" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} />
          </div>
        ))}
        {rows.length === 0 && <p className="px-5 py-4 text-ink-muted">Semua parameter memakai nilai bawaan.</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-4">
        <Button disabled={free.length === 0} onClick={() => setRows([...rows, { id: `n${Date.now()}`, key: free[0].key, value: free[0].value }])}><Plus size={16} aria-hidden="true" />Tambah Parameter</Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setRows(initial())}>Kembalikan Bawaan</Button>
          <Button variant="primary" disabled={!dirty} onClick={() => { setSaved(rows); toast.show(`Konfigurasi ${cfg.name} disimpan`) }}>Simpan Konfigurasi</Button>
        </div>
      </div>
    </Card>
  )
}
