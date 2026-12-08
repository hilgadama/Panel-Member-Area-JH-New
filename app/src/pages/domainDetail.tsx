import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { TODAY } from '../api/fixtures'
import type { DnsRecord, DnsType, DomainItem } from '../api/types'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { IconButton } from '../components/ui/IconButton'
import { RadioOption } from '../components/ui/RadioOption'
import { PageSkeleton } from '../components/ui/Skeleton'
import { Switch } from '../components/ui/Switch'
import { UnderlineTabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal } from '../lib/format'
import { STATUS_TONE } from './Ringkasan'

const TABS = [{ id: '', label: 'Ringkasan' }, { id: 'dns', label: 'DNS' }, { id: 'nameserver', label: 'Nameserver' }, { id: 'pengaturan', label: 'Pengaturan' }]

/** Kerangka halaman detail domain: judul, status, dan tab. */
export function DomainDetailLayout() {
  const { id = '' } = useParams()
  const api = useApi()
  const { version } = useApiContext()
  const navigate = useNavigate()
  const section = useLocation().pathname.split('/')[3] ?? ''
  const { data: d, loading } = useAsync(() => api.getDomain(id), [api, id], version)
  if (loading || !d) return <PageSkeleton />
  return (
    <>
      <PageHeader title={d.name} description={d.type === 'dibeli' ? 'Domain yang dibeli di Jagoan Hosting.' : 'Domain luar yang DNS-nya dikelola di Jagoan Hosting.'}
        actions={<Badge tone={STATUS_TONE[d.status]} dot>{d.statusLabel}</Badge>} />
      <div className="mb-5"><UnderlineTabs label="Bagian domain" tabs={TABS} value={section} onChange={(t) => navigate(`/domain/${id}${t ? `/${t}` : ''}`)} /></div>
      <Outlet />
    </>
  )
}

const useDomain = () => {
  const { id = '' } = useParams()
  const api = useApi()
  const { version } = useApiContext()
  return { id, api, version, ...useAsync(() => api.getDomain(id), [api, id], version) }
}

const daysLeft = (iso: string) => Math.round((Date.parse(iso) - Date.parse(TODAY)) / 86400000)

export function DomainRingkasan() {
  const { id, api, data: d } = useDomain()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [years, setYears] = useState(1)
  if (!d) return <PageSkeleton />
  const close = () => { setOpen(false); setYears(1) }
  const rows: [string, ReactNode][] = [
    ['Jenis', d.type === 'dibeli' ? 'Dibeli di Jagoan Hosting' : 'Domain luar'],
    ['Berlaku sampai', d.expires ? <><span className="tabular-nums">{formatTanggal(d.expires)}</span><span className="text-caption text-ink-muted"> · sisa {daysLeft(d.expires)} hari</span></> : '-'],
    ['Perpanjang otomatis', d.type === 'dibeli' ? (d.autoRenew ? 'Aktif' : 'Nonaktif') : '-'],
    ['Harga perpanjangan', d.priceYear ? `${formatRupiah(d.priceYear)}/thn` : '-'],
  ]
  return (
    <>
      <Card aria-label="Ringkasan domain">
        <CardHeader title="Ringkasan" action={d.type === 'dibeli' ? <Button variant="primary" onClick={() => setOpen(true)}>Perpanjang</Button> : undefined} />
        <dl className="m-0 grid">
          {rows.map(([k, v]) => <div key={k} className="grid gap-1 row-line px-5 py-3 sm:grid-cols-[14rem_1fr]"><dt className="text-ink-muted">{k}</dt><dd className="m-0">{v}</dd></div>)}
        </dl>
      </Card>
      <Card className="mt-4 p-5">
        <h2 className="text-title font-semibold">Arahkan domain ke hosting</h2>
        <p className="mt-1 text-ink-muted">Atur rekaman di <Link to={`/domain/${id}/dns`} className="font-bold text-brand-700">DNS</Link> atau ganti <Link to={`/domain/${id}/nameserver`} className="font-bold text-brand-700">nameserver</Link>.</p>
      </Card>
      <Dialog open={open} title={`Perpanjang ${d.name}`} description="Pilih lama perpanjangan." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="primary" onClick={async () => { await api.renewDomain(id, years); toast.show(`Perpanjangan ${d.name} dibuat. Selesaikan pembayaran di Tagihan.`); close() }}>Lanjut perpanjang</Button></>}>
        <div role="radiogroup" aria-label="Lama perpanjangan" className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5].map((y) => <RadioOption key={y} checked={years === y} onSelect={() => setYears(y)} title={`${y} tahun`} right={<span className="font-semibold tabular-nums">{formatRupiah((d.priceYear ?? 0) * y)}</span>} />)}
        </div>
      </Dialog>
    </>
  )
}

/* ---------------- DNS ---------------- */

const IPV4 = /^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/
const HOST = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+\.?$/i
export function validateDns(type: DnsType, name: string, value: string): { name?: string; value?: string } {
  const e: { name?: string; value?: string } = {}
  if (!name.trim()) e.name = 'Isi nama dulu. Pakai @ untuk domain utama.'
  const v = value.trim()
  if (type === 'A' && !IPV4.test(v)) e.value = 'Isi alamat IPv4 yang valid, contoh 103.12.34.56.'
  if (type === 'AAAA' && !(v.includes(':') && /^[0-9a-f:]+$/i.test(v))) e.value = 'Isi alamat IPv6 yang valid, contoh 2001:db8::1.'
  if ((type === 'CNAME' || type === 'MX') && !HOST.test(v)) e.value = 'Isi nama host yang valid, contoh mail.tokoku.com.'
  if (type === 'TXT' && !v) e.value = 'Isi teks rekaman dulu.'
  return e
}

function DnsDialog({ record, onClose, onSave }: { record: DnsRecord | null | 'baru'; onClose: () => void; onSave: (r: DnsRecord) => Promise<void> }) {
  const editing = record && record !== 'baru' ? record : null
  const [type, setType] = useState<DnsType>(editing?.type ?? 'A')
  const [name, setName] = useState(editing?.name ?? '')
  const [value, setValue] = useState(editing?.value ?? '')
  const [ttl, setTtl] = useState(String(editing?.ttl ?? 3600))
  const [errors, setErrors] = useState<{ name?: string; value?: string }>({})
  const save = async () => {
    const e = validateDns(type, name, value)
    setErrors(e)
    if (e.name || e.value) return
    await onSave({ id: editing?.id ?? `dns-${Date.now()}`, type, name: name.trim(), value: value.trim(), ttl: Number(ttl) })
  }
  return (
    <Dialog open title={editing ? 'Ubah rekaman DNS' : 'Tambah rekaman DNS'} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={save}>Simpan rekaman</Button></>}>
      <div className="flex flex-col gap-4 pb-1">
        <Field id="dns-type" label="Jenis"><Select id="dns-type" value={type} onChange={(e) => { setType(e.target.value as DnsType); setErrors({}) }}>{['A', 'AAAA', 'CNAME', 'MX', 'TXT'].map((t) => <option key={t}>{t}</option>)}</Select></Field>
        <Field id="dns-name" label="Nama" error={errors.name}><TextInput id="dns-name" invalid={!!errors.name} value={name} onChange={(e) => { setName(e.target.value); setErrors({ ...errors, name: undefined }) }} placeholder="@ atau www" /></Field>
        <Field id="dns-value" label="Nilai" error={errors.value}><TextInput id="dns-value" invalid={!!errors.value} value={value} onChange={(e) => { setValue(e.target.value); setErrors({ ...errors, value: undefined }) }} /></Field>
        <Field id="dns-ttl" label="TTL"><Select id="dns-ttl" value={ttl} onChange={(e) => setTtl(e.target.value)}>{[['300', '5 menit'], ['3600', '1 jam'], ['14400', '4 jam']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
      </div>
    </Dialog>
  )
}

export function DomainDns() {
  const { id, api, version } = useDomain()
  const toast = useToast()
  const { data: records } = useAsync(() => api.listDns(id), [api, id], version)
  const [dlg, setDlg] = useState<DnsRecord | null | 'baru'>(null)
  const [del, setDel] = useState<DnsRecord | null>(null)
  if (!records) return <PageSkeleton />
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-title font-semibold">Rekaman DNS</h2><p className="text-ink-muted">Arahkan domain ke hosting, email, dan layanan lain.</p></div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={async () => { await api.applyDefaultDns(id); toast.show('Rekaman bawaan Jagoan Hosting dipasang') }}>Pakai pengaturan Jagoan Hosting</Button>
          <Button variant="primary" onClick={() => setDlg('baru')}><Plus size={16} strokeWidth={2.2} aria-hidden="true" />Tambah rekaman</Button>
        </div>
      </div>
      <DataList<DnsRecord> rows={records} label="Rekaman DNS" actionsWidth="6.5rem"
        columns={[
          { header: 'Jenis', width: '5rem', cell: (r) => <Badge>{r.type}</Badge> },
          { header: 'Nama', width: 'minmax(0,1fr)', primary: true, cell: (r) => <span className="font-mono text-mono">{r.name}</span> },
          { header: 'Nilai', width: 'minmax(0,2fr)', cell: (r) => <span className="block truncate font-mono text-mono-sm text-ink-secondary">{r.value}</span> },
          { header: 'TTL', width: '5rem', cell: (r) => <span className="tabular-nums">{r.ttl}</span> },
        ]}
        actions={(r) => <>
          <IconButton label={`Ubah rekaman ${r.type} ${r.name}`} icon={Pencil} onClick={() => setDlg(r)} />
          <IconButton label={`Hapus rekaman ${r.type} ${r.name}`} icon={Trash2} onClick={() => setDel(r)} />
        </>} />
      {dlg && <DnsDialog key={dlg === 'baru' ? 'baru' : dlg.id} record={dlg} onClose={() => setDlg(null)} onSave={async (r) => { await api.saveDns(id, r); setDlg(null); toast.show(`Rekaman ${r.type} ${r.name} disimpan`) }} />}
      <Dialog open={!!del} title="Hapus rekaman DNS?" onClose={() => setDel(null)}
        footer={<><Button variant="ghost" onClick={() => setDel(null)}>Batal</Button><Button variant="danger" onClick={async () => { if (del) await api.deleteDns(id, del.id); setDel(null); toast.show('Rekaman dihapus') }}>Hapus rekaman</Button></>}>
        <p className="text-ink-secondary">Rekaman {del?.type} <b className="text-ink">{del?.name}</b> dihapus. Website atau email yang memakainya bisa berhenti bekerja.</p>
      </Dialog>
    </>
  )
}

/* ---------------- Nameserver ---------------- */

export function DomainNameserver() {
  const { id, api, version, data: d } = useDomain()
  const toast = useToast()
  const { data: ns } = useAsync(() => api.getNameservers(id), [api, id], version)
  const [mode, setMode] = useState<'jagoan' | 'sendiri' | null>(null)
  const [servers, setServers] = useState<string[]>(['', ''])
  if (!ns || !d) return <PageSkeleton />
  const current = mode ?? ns.mode
  return (
    <>
      <h2 className="mb-3 text-title font-semibold">Nameserver</h2>
      {d.type === 'luar' && (
        <Card aria-label="Status nameserver" className="mb-4 flex flex-wrap items-center gap-3 px-5 py-4">
          <span className="min-w-48 flex-1">Arahkan nameserver di registrar lama ke <code className="font-mono text-mono">ns1.jagoanhosting.id</code> dan <code className="font-mono text-mono">ns2.jagoanhosting.id</code>.</span>
          <Badge tone={ns.status === 'aktif' ? 'ok' : 'warn'} dot>{ns.status === 'aktif' ? 'Aktif' : 'Menunggu pengecekan'}</Badge>
          <Button variant="secondary" onClick={async () => { const r = await api.checkNameservers(id); toast.show(r.status === 'aktif' ? 'Nameserver sudah aktif' : 'Nameserver belum mengarah ke Jagoan Hosting', r.status === 'aktif' ? 'ok' : 'info') }}>Cek sekarang</Button>
        </Card>
      )}
      <div role="radiogroup" aria-label="Jenis nameserver" className="flex max-w-2xl flex-col gap-2">
        <RadioOption checked={current === 'jagoan'} onSelect={() => setMode('jagoan')} title="Nameserver Jagoan Hosting" hint="ns1.jagoanhosting.id dan ns2.jagoanhosting.id" />
        <RadioOption checked={current === 'sendiri'} onSelect={() => setMode('sendiri')} title="Nameserver sendiri" hint="Pakai nameserver dari penyedia lain, 2 sampai 4." />
      </div>
      {current === 'sendiri' && (
        <div className="mt-4 flex max-w-2xl flex-col gap-3">
          {servers.map((s, i) => <Field key={i} id={`ns-${i}`} label={`Nameserver ${i + 1}`}><TextInput id={`ns-${i}`} value={s} onChange={(e) => setServers(servers.map((x, j) => (j === i ? e.target.value : x)))} placeholder="contoh: ns1.penyedia.com" /></Field>)}
          {servers.length < 4 && <div><Button variant="ghost" size="sm" onClick={() => setServers([...servers, ''])}><Plus size={14} aria-hidden="true" />Tambah nameserver</Button></div>}
        </div>
      )}
      <div className="mt-5"><Button variant="primary" onClick={async () => {
        if (current === 'sendiri' && servers.filter((s) => s.trim()).length < 2) { toast.show('Isi minimal 2 nameserver', 'info'); return }
        await api.setNameservers(id, current, servers.filter((s) => s.trim())); toast.show('Nameserver disimpan')
      }}>Simpan nameserver</Button></div>
    </>
  )
}

/* ---------------- Pengaturan ---------------- */

export function DomainPengaturan() {
  const { api, data: d } = useDomain()
  const toast = useToast()
  const [email, setEmail] = useState('dorothy@tokobatiksekar.com')
  if (!d) return <PageSkeleton />
  const set = async (next: DomainItem, msg: string) => { await api.updateDomain(next); toast.show(msg) }
  return (
    <>
      <h2 className="mb-3 text-title font-semibold">Pengaturan domain</h2>
      <Card className="max-w-2xl">
        {d.type === 'dibeli' && <>
          <div className="flex items-center gap-4 px-5 py-4"><div className="min-w-0 flex-1"><b className="font-semibold">Kunci domain</b><p className="text-ink-muted">Mencegah domain dipindahkan tanpa izinmu.</p></div>
            <Switch checked={d.locked ?? false} label="Kunci domain" onChange={(v) => set({ ...d, locked: v }, `Kunci domain ${v ? 'diaktifkan' : 'dinonaktifkan'}`)} /></div>
          <div className="flex items-center gap-4 border-t border-line px-5 py-4"><div className="min-w-0 flex-1"><b className="font-semibold">Perpanjang otomatis</b><p className="text-ink-muted">Tagihan dibuat sebelum domain berakhir.</p></div>
            <Switch checked={d.autoRenew} label="Perpanjang otomatis" onChange={(v) => set({ ...d, autoRenew: v }, `Perpanjang otomatis ${v ? 'diaktifkan' : 'dinonaktifkan'}`)} /></div>
        </>}
        <form className={`flex flex-col gap-4 p-5 ${d.type === 'dibeli' ? 'border-t border-line' : ''}`} onSubmit={(e) => { e.preventDefault(); toast.show('Kontak domain disimpan') }}>
          <Field id="kontak" label="Email kontak pemilik"><TextInput id="kontak" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <div><Button type="submit" variant="primary">Simpan kontak</Button></div>
        </form>
      </Card>
    </>
  )
}
