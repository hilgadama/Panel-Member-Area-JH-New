import { Copy, Pencil, Terminal, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { FirewallRule, SshKey, VpsServer, VpsSnapshot } from '../api/types'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { IconButton } from '../components/ui/IconButton'
import { ProgressBar } from '../components/ui/ProgressBar'
import { RadioOption } from '../components/ui/RadioOption'
import { PageSkeleton } from '../components/ui/Skeleton'
import { UnderlineTabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal } from '../lib/format'
import { OS_TEMPLATES, SNAPSHOT_LIMIT, VPS_PRODUCTS, planPrice, validateRule } from '../lib/vps'
import { VPS_STATUS } from './vpsPages'

const TABS = [
  { id: '', label: 'Ringkasan' }, { id: 'konsol', label: 'Konsol' }, { id: 'snapshot', label: 'Snapshot' },
  { id: 'firewall', label: 'Firewall' }, { id: 'jaringan', label: 'Jaringan' }, { id: 'pengaturan', label: 'Pengaturan' },
]

const useServer = () => useOutletContext<VpsServer>()

function Confirm({ title, description, action, danger, onConfirm, onClose, disabled, children }: { title: string; description?: string; action: string; danger?: boolean; onConfirm: () => void | Promise<void>; onClose: () => void; disabled?: boolean; children?: ReactNode }) {
  return (
    <Dialog open title={title} description={description} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant={danger ? 'danger' : 'primary'} disabled={disabled} onClick={async () => { await onConfirm(); onClose() }}>{action}</Button></>}>
      {children}
    </Dialog>
  )
}

/* ---------------- Kerangka detail ---------------- */

export function VpsDetailLayout() {
  const { id = '' } = useParams()
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const navigate = useNavigate()
  const section = useLocation().pathname.split('/')[3] ?? ''
  const { data: sv, loading } = useAsync(() => api.getVpsServer(id), [api, id], version)
  const [dlg, setDlg] = useState<'stop' | 'restart' | 'renew' | null>(null)
  const [years, setYears] = useState(1)
  if (loading || !sv) return <PageSkeleton />
  const st = VPS_STATUS[sv.status]
  const close = () => { setDlg(null); setYears(1) }
  const yearly = planPrice(sv.product, sv.plan) * 12
  return (
    <>
      <PageHeader title={sv.name} description={`${sv.product} · ${sv.plan} · ${sv.ip}`}
        actions={<>
          <span aria-label="Status server" className="inline-flex"><Badge tone={st.tone} dot>{st.label}</Badge></span>
          {sv.status === 'mati' && <Button onClick={() => { void api.vpsPower(id, 'start') }}>Nyalakan</Button>}
          {sv.status === 'berjalan' && <><Button onClick={() => setDlg('restart')}>Restart</Button><Button onClick={() => setDlg('stop')}>Matikan</Button></>}
          <Button onClick={() => setDlg('renew')}>Perpanjang</Button>
        </>} />
      <div className="mb-5"><UnderlineTabs label="Bagian server" tabs={TABS} value={section} onChange={(t) => navigate(`/vps/${id}${t ? `/${t}` : ''}`)} /></div>
      <Outlet context={sv} />
      {dlg === 'stop' && <Confirm title={`Matikan ${sv.name}?`} description="Layanan di server berhenti sampai kamu menyalakannya lagi." action="Matikan" danger onClose={close} onConfirm={() => { void api.vpsPower(id, 'stop') }} />}
      {dlg === 'restart' && <Confirm title={`Restart ${sv.name}?`} description="Server mati sebentar lalu menyala lagi." action="Restart" danger onClose={close} onConfirm={() => { void api.vpsPower(id, 'restart') }} />}
      {dlg === 'renew' && (
        <Confirm title={`Perpanjang ${sv.name}`} description="Pilih lama perpanjangan." action="Lanjut perpanjang" onClose={close}
          onConfirm={async () => { await api.renewVps(id, years); toast.show(`Perpanjangan ${sv.name} dibuat. Selesaikan pembayaran di Tagihan.`) }}>
          <div role="radiogroup" aria-label="Lama perpanjangan" className="flex flex-col gap-2">
            {[1, 2, 3].map((y) => <RadioOption key={y} checked={years === y} onSelect={() => setYears(y)} title={`${y} tahun`} right={<span className="font-semibold tabular-nums">{formatRupiah(yearly * y)}</span>} />)}
          </div>
        </Confirm>
      )}
    </>
  )
}

/* ---------------- Ringkasan ---------------- */

export function VpsRingkasan() {
  const sv = useServer()
  const rows: [string, string][] = [['Hostname', sv.hostname], ['IP publik', sv.ip], ['Sistem operasi', sv.os], ['Paket', `${sv.product} ${sv.plan}`], ['Lokasi', sv.location], ['Uptime', sv.status === 'berjalan' ? `${sv.uptimeDays} hari` : '-'], ['Berlaku sampai', formatTanggal(sv.expires)]]
  const meters: [string, number][] = [['CPU', sv.usage.cpu], ['RAM', sv.usage.ram], ['Disk', sv.usage.disk]]
  return (
    <div className="flex flex-col gap-5">
      <Card className="p-5">
        <h2 className="mb-4 text-heading font-bold">Informasi server</h2>
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-line pb-2"><dt className="text-ink-muted">{k}</dt><dd className="min-w-0 truncate font-semibold">{v}</dd></div>)}
        </dl>
      </Card>
      <Card className="p-5">
        <h2 className="mb-4 text-heading font-bold">Pemakaian</h2>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          {meters.map(([label, v]) => {
            const val = sv.status === 'berjalan' ? v : 0
            return (
              <div key={label} className="flex min-w-0 flex-[1_1_12rem] flex-col gap-2">
                <div className="flex justify-between gap-2"><span className="text-caption-strong font-semibold uppercase tracking-wide text-ink-muted">{label}</span><span className="text-caption-strong font-bold tabular-nums">{val}%</span></div>
                <ProgressBar value={val} tone={val >= 85 ? 'warn' : 'brand'} label={`Pemakaian ${label}`} />
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

/* ---------------- Konsol ---------------- */

function SshKeyDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const api = useApi()
  const toast = useToast()
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  const [err, setErr] = useState<{ name?: string; key?: string }>({})
  const submit = async () => {
    const e = { name: name.trim() ? undefined : 'Isi nama kunci dulu.', key: /^ssh-\S+\s+\S+/.test(key.trim()) ? undefined : 'Kunci publik harus diawali ssh-, contoh ssh-ed25519 AAAA…' }
    setErr(e)
    if (e.name || e.key) return
    await api.addSshKey(id, { name: name.trim(), key: key.trim() })
    toast.show(`Kunci ${name.trim()} ditambahkan`)
    onClose()
  }
  return (
    <Dialog open title="Tambah kunci SSH" onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={submit}>Simpan kunci</Button></>}>
      <div className="flex flex-col gap-4 pb-1">
        <Field id="ssh-name" label="Nama kunci" error={err.name}><TextInput id="ssh-name" value={name} onChange={(e) => setName(e.target.value)} invalid={!!err.name} /></Field>
        <Field id="ssh-key" label="Kunci publik" error={err.key}><TextInput id="ssh-key" value={key} onChange={(e) => setKey(e.target.value)} invalid={!!err.key} placeholder="ssh-ed25519 AAAA…" /></Field>
      </div>
    </Dialog>
  )
}

export function VpsKonsol() {
  const sv = useServer()
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const { data: keys } = useAsync(() => api.listSshKeys(sv.id), [api, sv.id], version)
  const [addKey, setAddKey] = useState(false)
  const [pw, setPw] = useState<string | null>(null)
  const user = sv.windows ? 'Administrator' : 'root'
  const cmd = `ssh root@${sv.ip}`
  const reset = async () => setPw(await api.resetRootPassword(sv.id))
  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-heading font-bold">{sv.windows ? 'Remote Desktop' : 'Konsol'}</h2>
          {!sv.windows && <Button disabled={sv.status !== 'berjalan'} onClick={() => toast.show('Konsol contoh, belum tersambung ke server sungguhan')}><Terminal size={16} aria-hidden="true" />Buka konsol</Button>}
        </div>
        {sv.windows ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            <div><dt className="text-caption text-ink-muted">Alamat</dt><dd className="font-mono text-mono-sm">{sv.ip}:3389</dd></div>
            <div><dt className="text-caption text-ink-muted">Pengguna</dt><dd className="font-mono text-mono-sm">{user}</dd></div>
          </dl>
        ) : (
          <>
            <pre aria-label="Contoh terminal" className="overflow-x-auto rounded-lg bg-card-dark p-4 font-mono text-mono-sm text-on-card-dark">{`${sv.os} ${sv.hostname}\nLast login: ${formatTanggal(sv.expires)} dari 203.0.113.8\nroot@${sv.hostname}:~# _`}</pre>
            <div className="flex flex-wrap items-center gap-3">
              <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-mono-sm">{cmd}</code>
              <Button onClick={() => { void navigator.clipboard?.writeText(cmd); toast.show('Perintah SSH disalin') }}><Copy size={16} aria-hidden="true" />Salin perintah</Button>
            </div>
          </>
        )}
        <div><Button onClick={reset}>{`Reset kata sandi ${user}`}</Button></div>
      </Card>
      {!sv.windows && (
        <Card className="flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-heading font-bold">Kunci SSH</h2><Button variant="primary" onClick={() => setAddKey(true)}>Tambah kunci SSH</Button></div>
          {keys && keys.length === 0 ? <p className="text-ink-muted">Belum ada kunci SSH. Tambah kunci supaya bisa masuk tanpa kata sandi.</p> : keys && (
            <DataList<SshKey> rows={keys} label="Kunci SSH" actionsWidth="3rem"
              columns={[{ header: 'Nama', primary: true, cell: (r) => r.name }, { header: 'Sidik jari', width: 'minmax(0,2fr)', cell: (r) => <span className="block truncate font-mono text-mono-sm">{r.fingerprint}</span> }]}
              actions={(r) => <IconButton label={`Hapus kunci ${r.name}`} icon={Trash2} onClick={async () => { await api.deleteSshKey(sv.id, r.id) }} />} />
          )}
        </Card>
      )}
      {addKey && <SshKeyDialog id={sv.id} onClose={() => setAddKey(false)} />}
      {pw && (
        <Dialog open title={`Kata sandi ${user} baru`} description="Simpan sekarang, kata sandi ini hanya tampil sekali." onClose={() => setPw(null)} footer={<Button variant="primary" onClick={() => setPw(null)}>Selesai</Button>}>
          <code data-testid="root-password" className="block break-all rounded-lg bg-surface-subtle px-3 py-3 font-mono text-mono-sm">{pw}</code>
        </Dialog>
      )}
    </div>
  )
}

/* ---------------- Snapshot ---------------- */

export function VpsSnapshotPage() {
  const sv = useServer()
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const { data } = useAsync(() => api.listSnapshots(sv.id), [api, sv.id], version)
  const [ask, setAsk] = useState<{ kind: 'restore' | 'delete'; sn: VpsSnapshot } | null>(null)
  if (!data) return <PageSkeleton />
  const full = data.length >= SNAPSHOT_LIMIT
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-heading font-bold">Snapshot</h2><p className="text-caption text-ink-muted">{full ? `Batas ${SNAPSHOT_LIMIT} snapshot tercapai. Hapus satu untuk membuat yang baru.` : `${data.length} dari ${SNAPSHOT_LIMIT} snapshot terpakai.`}</p></div>
        <Button variant="primary" disabled={full} onClick={async () => { await api.createSnapshot(sv.id); toast.show('Snapshot dibuat') }}>Ambil snapshot</Button>
      </div>
      {data.length === 0 ? <p className="text-ink-muted">Belum ada snapshot.</p> : (
        <DataList<VpsSnapshot> rows={data} label="Snapshot" actionsWidth="10rem"
          columns={[{ header: 'Nama', primary: true, cell: (r) => r.name }, { header: 'Ukuran', cell: (r) => `${r.sizeGb} GB` }, { header: 'Dibuat', cell: (r) => formatTanggal(r.createdAt) }]}
          actions={(r) => <><Button size="sm" aria-label={`Pulihkan snapshot ${r.name}`} onClick={() => setAsk({ kind: 'restore', sn: r })}>Pulihkan</Button><IconButton label={`Hapus snapshot ${r.name}`} icon={Trash2} onClick={() => setAsk({ kind: 'delete', sn: r })} /></>} />
      )}
      {ask?.kind === 'restore' && <Confirm title={`Pulihkan ${ask.sn.name}?`} description="Data server kembali ke keadaan snapshot ini. Perubahan sesudahnya hilang." action="Pulihkan" danger onClose={() => setAsk(null)} onConfirm={async () => { await api.restoreSnapshot(sv.id, ask.sn.id); toast.show('Snapshot dipulihkan') }} />}
      {ask?.kind === 'delete' && <Confirm title={`Hapus ${ask.sn.name}?`} description="Snapshot yang dihapus tidak bisa dikembalikan." action="Hapus snapshot" danger onClose={() => setAsk(null)} onConfirm={async () => { await api.deleteSnapshot(sv.id, ask.sn.id) }} />}
    </Card>
  )
}

/* ---------------- Firewall ---------------- */

const PRESETS: { name: string; label: string; ports: string[] }[] = [
  { name: 'Web', label: 'Web (80, 443)', ports: ['80', '443'] }, { name: 'SSH', label: 'SSH (22)', ports: ['22'] }, { name: 'Email', label: 'Email (25, 587, 993)', ports: ['25', '587', '993'] },
]
const newRuleId = () => `fw-${Math.random().toString(36).slice(2, 9)}`

function RuleDialog({ id, rule, onClose }: { id: string; rule?: FirewallRule; onClose: () => void }) {
  const api = useApi()
  const [protocol, setProtocol] = useState<FirewallRule['protocol']>(rule?.protocol ?? 'TCP')
  const [port, setPort] = useState(rule?.port ?? '')
  const [source, setSource] = useState(rule?.source ?? '0.0.0.0/0')
  const [action, setAction] = useState<FirewallRule['action']>(rule?.action ?? 'izinkan')
  const [err, setErr] = useState<{ port?: string; source?: string }>({})
  const submit = async () => {
    const e = validateRule(protocol, port, source)
    setErr(e)
    if (e.port || e.source) return
    await api.saveFirewall(id, { id: rule?.id ?? newRuleId(), protocol, port: protocol === 'ICMP' ? '-' : port.trim(), source: source.trim(), action })
    onClose()
  }
  return (
    <Dialog open title={rule ? 'Ubah aturan firewall' : 'Tambah aturan firewall'} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={submit}>Simpan aturan</Button></>}>
      <div className="flex flex-col gap-4 pb-1">
        <Field id="fw-proto" label="Protokol"><Select id="fw-proto" value={protocol} onChange={(e) => setProtocol(e.target.value as FirewallRule['protocol'])}><option>TCP</option><option>UDP</option><option>ICMP</option></Select></Field>
        {protocol !== 'ICMP' && <Field id="fw-port" label="Port" error={err.port}><TextInput id="fw-port" inputMode="numeric" value={port} onChange={(e) => setPort(e.target.value)} invalid={!!err.port} /></Field>}
        <Field id="fw-src" label="Sumber" error={err.source} hint="0.0.0.0/0 berarti semua alamat."><TextInput id="fw-src" value={source} onChange={(e) => setSource(e.target.value)} invalid={!!err.source} /></Field>
        <Field id="fw-act" label="Aksi"><Select id="fw-act" value={action} onChange={(e) => setAction(e.target.value as FirewallRule['action'])}><option value="izinkan">Izinkan</option><option value="tolak">Tolak</option></Select></Field>
      </div>
    </Dialog>
  )
}

export function VpsFirewall() {
  const sv = useServer()
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const { data } = useAsync(() => api.listFirewall(sv.id), [api, sv.id], version)
  const [edit, setEdit] = useState<FirewallRule | 'baru' | null>(null)
  const [del, setDel] = useState<FirewallRule | null>(null)
  if (!data) return <PageSkeleton />
  const preset = async (p: (typeof PRESETS)[number]) => {
    for (const port of p.ports) if (!data.some((r) => r.protocol === 'TCP' && r.port === port && r.source === '0.0.0.0/0')) await api.saveFirewall(sv.id, { id: newRuleId(), protocol: 'TCP', port, source: '0.0.0.0/0', action: 'izinkan' })
    toast.show(`Preset ${p.name} ditambahkan`)
  }
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-heading font-bold">Firewall</h2><p className="text-caption text-ink-muted">Aturan untuk lalu lintas masuk ke server.</p></div><Button variant="primary" onClick={() => setEdit('baru')}>Tambah aturan</Button></div>
      <div className="flex flex-wrap items-center gap-2"><span className="text-caption text-ink-muted">Preset cepat</span>{PRESETS.map((p) => <Button key={p.name} size="sm" onClick={() => preset(p)}>{p.label}</Button>)}</div>
      {data.length === 0 ? <p className="text-ink-muted">Belum ada aturan. Semua lalu lintas masuk diizinkan.</p> : (
        <DataList<FirewallRule> rows={data} label="Aturan firewall" actionsWidth="6rem"
          columns={[{ header: 'Protokol', primary: true, cell: (r) => r.protocol }, { header: 'Port', cell: (r) => <span className="tabular-nums">{r.port}</span> }, { header: 'Sumber', cell: (r) => <span className="font-mono text-mono-sm">{r.source}</span> }, { header: 'Aksi', cell: (r) => <Badge tone={r.action === 'izinkan' ? 'ok' : 'crit'}>{r.action === 'izinkan' ? 'Izinkan' : 'Tolak'}</Badge> }]}
          actions={(r) => <><IconButton label={`Ubah aturan ${r.protocol} ${r.port}`} icon={Pencil} onClick={() => setEdit(r)} /><IconButton label={`Hapus aturan ${r.protocol} ${r.port}`} icon={Trash2} onClick={() => setDel(r)} /></>} />
      )}
      {edit && <RuleDialog id={sv.id} rule={edit === 'baru' ? undefined : edit} onClose={() => setEdit(null)} />}
      {del && <Confirm title={`Hapus aturan ${del.protocol} ${del.port}?`} description="Lalu lintas yang diatur aturan ini tidak lagi difilter." action="Hapus aturan" danger onClose={() => setDel(null)} onConfirm={async () => { await api.deleteFirewall(sv.id, del.id) }} />}
    </Card>
  )
}

/* ---------------- Jaringan ---------------- */

export function VpsJaringan() {
  const sv = useServer()
  const api = useApi()
  const toast = useToast()
  const { data: domains } = useAsync(() => api.listVpsDomains(sv.id), [api, sv.id])
  const [domain, setDomain] = useState('')
  const [ptr, setPtr] = useState(sv.ptr)
  if (!domains) return <PageSkeleton />
  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-5">
        <div><h2 className="text-heading font-bold">Domain forward</h2><p className="text-caption text-ink-muted">Arahkan domainmu ke IP server ini. Rekaman A di DNS domain diperbarui.</p></div>
        <div className="flex flex-wrap items-end gap-3">
          <Field id="fw-domain" label="Domain" className="min-w-56 flex-1">
            <Select id="fw-domain" value={domain} onChange={(e) => setDomain(e.target.value)}>
              <option value="">Pilih domain</option>
              {domains.map((d) => <option key={d.domainId} value={d.domainId}>{d.name}</option>)}
            </Select>
          </Field>
          <Button variant="primary" disabled={!domain} onClick={async () => { const d = domains.find((x) => x.domainId === domain); await api.forwardDomain(sv.id, domain); toast.show(`${d?.name} diarahkan ke ${sv.ip}`); setDomain('') }}>Arahkan domain</Button>
        </div>
      </Card>
      <Card className="flex flex-col gap-4 p-5">
        <div><h2 className="text-heading font-bold">Reverse DNS</h2><p className="text-caption text-ink-muted">Nama yang muncul saat IP {sv.ip} dicek balik, penting untuk server email.</p></div>
        <div className="flex flex-wrap items-end gap-3">
          <Field id="ptr" label="Rekaman PTR" className="min-w-56 flex-1"><TextInput id="ptr" value={ptr} onChange={(e) => setPtr(e.target.value)} /></Field>
          <Button onClick={async () => { await api.updateVps({ ...sv, ptr: ptr.trim() }); toast.show('Reverse DNS disimpan') }}>Simpan PTR</Button>
        </div>
      </Card>
    </div>
  )
}

/* ---------------- Pengaturan ---------------- */

export function VpsPengaturan() {
  const sv = useServer()
  const api = useApi()
  const toast = useToast()
  const [name, setName] = useState(sv.name)
  const [host, setHost] = useState(sv.hostname)
  const plans = VPS_PRODUCTS.find((p) => p.name === sv.product)?.plans ?? []
  const [plan, setPlan] = useState(sv.plan)
  const [os, setOs] = useState(sv.os)
  const [dlg, setDlg] = useState<'reinstall' | 'cancel' | null>(null)
  const [typed, setTyped] = useState('')
  const diff = planPrice(sv.product, plan) - planPrice(sv.product, sv.plan)
  const templates = OS_TEMPLATES[sv.windows ? 'windows' : 'linux']
  const close = () => { setDlg(null); setTyped('') }
  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-5">
        <h2 className="text-heading font-bold">Nama dan hostname</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="vps-name" label="Nama tampilan"><TextInput id="vps-name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field id="vps-host" label="Hostname"><TextInput id="vps-host" value={host} onChange={(e) => setHost(e.target.value)} /></Field>
        </div>
        <div><Button variant="primary" disabled={!name.trim() || !host.trim()} onClick={async () => { await api.updateVps({ ...sv, name: name.trim(), hostname: host.trim() }); toast.show('Pengaturan server disimpan') }}>Simpan perubahan</Button></div>
      </Card>
      <Card className="flex flex-col gap-4 p-5">
        <div><h2 className="text-heading font-bold">Ubah paket</h2><p className="text-caption text-ink-muted">Pilihan terbatas pada paket {sv.product}. Paket saat ini {sv.plan}.</p></div>
        <div className="flex flex-wrap items-end gap-3">
          <Field id="vps-plan" label="Paket baru" className="min-w-56 flex-1"><Select id="vps-plan" value={plan} onChange={(e) => setPlan(e.target.value)}>{plans.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}</Select></Field>
          <Button disabled={diff === 0} onClick={async () => { await api.updateVps({ ...sv, plan }); toast.show(`Paket diubah ke ${plan}`) }}>Terapkan paket</Button>
        </div>
        {diff !== 0 && <p className="text-ink-muted">Selisih harga {diff > 0 ? '+' : '-'}{formatRupiah(Math.abs(diff))}/bln dari paket sekarang.</p>}
      </Card>
      <Card className="flex flex-col gap-4 p-5">
        <div><h2 className="text-heading font-bold">Pasang ulang OS</h2><p className="text-caption text-ink-muted">Semua data di server dihapus dan diganti sistem operasi baru.</p></div>
        <div><Button onClick={() => setDlg('reinstall')}>Pasang ulang OS</Button></div>
      </Card>
      <Card className="flex flex-col gap-4 p-5">
        <div><h2 className="text-heading font-bold">Batalkan layanan</h2><p className="text-caption text-ink-muted">Layanan berhenti saat masa aktif berakhir pada {formatTanggal(sv.expires)}.</p></div>
        <div><Button onClick={() => setDlg('cancel')}>Batalkan layanan</Button></div>
      </Card>
      {dlg === 'reinstall' && (
        <Confirm title="Pasang ulang OS?" description={`Semua data di ${sv.name} akan hilang. Ketik nama server untuk melanjutkan.`} action="Pasang ulang" danger disabled={typed !== sv.name} onClose={close}
          onConfirm={async () => { void api.reinstallVps(sv.id, os); toast.show('Pemasangan ulang dimulai') }}>
          <div className="flex flex-col gap-4 pb-1">
            <Field id="re-os" label="Template OS"><Select id="re-os" value={os} onChange={(e) => setOs(e.target.value)}>{templates.map((t) => <option key={t}>{t}</option>)}</Select></Field>
            <Field id="re-name" label="Nama server"><TextInput id="re-name" value={typed} onChange={(e) => setTyped(e.target.value)} /></Field>
          </div>
        </Confirm>
      )}
      {dlg === 'cancel' && <Confirm title="Batalkan layanan?" description="Permintaan pembatalan dikirim ke tim kami. Data dihapus 7 hari setelah masa aktif berakhir." action="Batalkan layanan" danger onClose={close} onConfirm={() => toast.show('Permintaan pembatalan dikirim')} />}
    </div>
  )
}
