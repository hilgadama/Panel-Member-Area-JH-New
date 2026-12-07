import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { EmailAccount, EmailAlias, EmailDnsRecord, EmailPlanName, EmailService } from '../api/types'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button, LinkButton } from '../components/ui/Button'
import { buttonClass } from '../components/ui/Button'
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
import { passwordStrength } from '../lib/password'
import { formatRupiah, formatTanggal } from '../lib/format'
import { PlanGrid, type Plan } from './planCards'

export const WEBMAIL_URL = 'https://webmail.jagoanhosting.com'
export const EMAIL_PLANS: (Plan & { id: EmailPlanName; limit: number })[] = [
  { id: 'Starter', name: 'Email Starter', spec: '5 akun · 5 GB per akun', price: 15000, limit: 5 },
  { id: 'Bisnis', name: 'Email Bisnis', spec: '25 akun · 10 GB per akun', price: 45000, limit: 25 },
  { id: 'Pro', name: 'Email Pro', spec: '100 akun · 25 GB per akun', price: 125000, limit: 100 },
]

/* ---------------- Daftar layanan ---------------- */

export function EmailListPage() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync(() => api.listEmailServices(), [api], version)
  if (loading || !data) return <PageSkeleton />
  return (
    <>
      <PageHeader title="Email saya" description="Email dengan nama domain bisnismu sendiri, satu layanan per domain."
        actions={data.length > 0 ? <LinkButton to="/email/beli" variant="primary"><Plus size={16} strokeWidth={2.2} aria-hidden="true" />Beli email</LinkButton> : undefined} />
      {data.length === 0 ? (
        <>
          <div className="mb-5 max-w-prose"><h2 className="text-title font-semibold">Belum ada layanan email</h2><p className="text-ink-muted">Pilih paket email untuk domainmu. Akun, DNS, dan webmail diatur dari sini.</p></div>
          <PlanGrid plans={EMAIL_PLANS} cta="Pilih paket" to="/email/beli" />
        </>
      ) : (
        <DataList<EmailService> rows={data} label="Layanan email"
          columns={[
            { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <><span className="block truncate">{r.domain}</span><span className="text-caption font-normal text-ink-muted">Paket {r.plan}</span></> },
            { header: 'Akun', cell: (r) => <span className="tabular-nums">{r.accounts} / {r.accountLimit} akun</span> },
            { header: 'Berlaku sampai', cell: (r) => <span className="tabular-nums">{formatTanggal(r.expires)}</span> },
            { header: 'DNS', cell: (r) => <Badge tone={r.dnsComplete ? 'ok' : 'warn'} dot>{r.dnsComplete ? 'Lengkap' : 'Belum lengkap'}</Badge> },
          ]}
          actions={(r) => <LinkButton to={`/email/${r.id}`} variant="secondary" size="sm" aria-label={`Kelola email ${r.domain}`}>Kelola</LinkButton>} />
      )}
    </>
  )
}

/* ---------------- Detail layanan ---------------- */

const TABS = [{ id: '', label: 'Akun email' }, { id: 'dns', label: 'DNS email' }, { id: 'pengaturan', label: 'Pengaturan' }]

export function EmailDetailLayout() {
  const { id = '' } = useParams()
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const navigate = useNavigate()
  const section = useLocation().pathname.split('/')[3] ?? ''
  const { data: sv, loading } = useAsync(() => api.getEmailService(id), [api, id], version)
  const [open, setOpen] = useState(false)
  const [years, setYears] = useState(1)
  if (loading || !sv) return <PageSkeleton />
  const close = () => { setOpen(false); setYears(1) }
  return (
    <>
      <PageHeader title={sv.domain} description={`Paket ${sv.plan} · berlaku sampai ${formatTanggal(sv.expires)}`} actions={<Button variant="secondary" onClick={() => setOpen(true)}>Perpanjang</Button>} />
      <div className="mb-5"><UnderlineTabs label="Bagian email" tabs={TABS} value={section} onChange={(t) => navigate(`/email/${id}${t ? `/${t}` : ''}`)} /></div>
      <Outlet />
      <Dialog open={open} title={`Perpanjang email ${sv.domain}`} description="Pilih lama perpanjangan." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="primary" onClick={async () => { await api.renewEmail(id, years); toast.show(`Perpanjangan email ${sv.domain} dibuat. Selesaikan pembayaran di Tagihan.`); close() }}>Lanjut perpanjang</Button></>}>
        <div role="radiogroup" aria-label="Lama perpanjangan" className="flex flex-col gap-2">
          {[1, 2, 3].map((y) => <RadioOption key={y} checked={years === y} onSelect={() => setYears(y)} title={`${y} tahun`} right={<span className="font-semibold tabular-nums">{formatRupiah(sv.priceYear * y)}</span>} />)}
        </div>
      </Dialog>
    </>
  )
}

function useService() {
  const { id = '' } = useParams()
  const api = useApi()
  const { version } = useApiContext()
  return { id, api, version, ...useAsync(() => api.getEmailService(id), [api, id], version) }
}

/* ---------------- Akun email ---------------- */

const NAME_OK = /^[a-z0-9._-]+$/
const STRENGTH_TONE = { lemah: 'text-critical', sedang: 'text-warning', kuat: 'text-success' } as const

function CreateAccountDialog({ service, onClose }: { service: EmailService; onClose: () => void }) {
  const api = useApi()
  const toast = useToast()
  const [name, setName] = useState('')
  const [pw, setPw] = useState('')
  const [quota, setQuota] = useState('10')
  const [errors, setErrors] = useState<{ name?: string; pw?: string }>({})
  const strength = passwordStrength(pw)
  const submit = async () => {
    const e = {
      name: !name.trim() ? 'Isi nama akun dulu.' : !NAME_OK.test(name.trim()) ? 'Pakai huruf kecil, angka, titik, atau minus.' : undefined,
      pw: pw.length < 10 ? 'Kata sandi minimal 10 karakter.' : undefined,
    }
    setErrors(e)
    if (e.name || e.pw) return
    const acc = await api.createEmailAccount(service.id, { name: name.trim(), quotaGb: Number(quota) })
    toast.show(`Akun ${acc.address} berhasil dibuat`)
    onClose()
  }
  return (
    <Dialog open title="Buat akun email" onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={submit}>Buat akun</Button></>}>
      <div className="flex flex-col gap-4 pb-1">
        <Field id="ea-name" label="Nama akun" error={errors.name} hint={`Akan menjadi nama@${service.domain}`}><TextInput id="ea-name" invalid={!!errors.name} value={name} onChange={(e) => { setName(e.target.value); setErrors({ ...errors, name: undefined }) }} /></Field>
        <Field id="ea-pw" label="Kata sandi" error={errors.pw}>
          <TextInput id="ea-pw" type="password" autoComplete="new-password" invalid={!!errors.pw} value={pw} onChange={(e) => { setPw(e.target.value); setErrors({ ...errors, pw: undefined }) }} />
        </Field>
        {pw && <span className={`text-caption-strong font-semibold ${STRENGTH_TONE[strength]}`}>Kekuatan: {strength}</span>}
        <Field id="ea-quota" label="Kuota"><Select id="ea-quota" value={quota} onChange={(e) => setQuota(e.target.value)}>{['5', '10', '25'].map((q) => <option key={q} value={q}>{q} GB</option>)}</Select></Field>
      </div>
    </Dialog>
  )
}

export function EmailAkun() {
  const { id, api, version, data: sv } = useService()
  const toast = useToast()
  const { data: accounts } = useAsync(() => api.listEmailAccounts(id), [api, id], version)
  const [create, setCreate] = useState(false)
  const [pwFor, setPwFor] = useState<EmailAccount | null>(null)
  const [newPw, setNewPw] = useState('')
  const [pwErr, setPwErr] = useState('')
  const [del, setDel] = useState<EmailAccount | null>(null)
  if (!sv || !accounts) return <PageSkeleton />
  const full = accounts.length >= sv.accountLimit
  const closePw = () => { setPwFor(null); setNewPw(''); setPwErr('') }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-title font-semibold">Akun email</h2><p className="text-ink-muted tabular-nums">{accounts.length} dari {sv.accountLimit} akun terpakai</p></div>
        <Button variant="primary" disabled={full} onClick={() => setCreate(true)}><Plus size={16} strokeWidth={2.2} aria-hidden="true" />Buat akun</Button>
      </div>
      {full && <p className="mb-4 rounded-sm border border-line bg-surface-subtle px-4 py-3 text-ink-secondary">Batas paket {sv.plan} tercapai ({sv.accountLimit} akun). Upgrade paket untuk menambah akun.</p>}
      <DataList<EmailAccount> rows={accounts} label="Akun email" actionsWidth="17rem"
        columns={[
          { header: 'Alamat email', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.address}</span> },
          { header: 'Pemakaian', width: 'minmax(0,1.5fr)', cell: (r) => <div className="flex flex-col gap-1.5"><ProgressBar value={(r.usedGb / r.quotaGb) * 100} tone={r.usedGb / r.quotaGb > 0.75 ? 'warn' : 'brand'} label={`Pemakaian ${r.address}`} /><span className="text-caption text-ink-muted tabular-nums">{String(r.usedGb).replace('.', ',')} / {r.quotaGb} GB</span></div> },
        ]}
        actions={(r) => <>
          <a href={WEBMAIL_URL} target="_blank" rel="noopener noreferrer" data-variant="secondary" className={buttonClass('secondary', 'sm')}>Buka webmail</a>
          <IconButton label={`Ganti kata sandi ${r.address}`} icon={Pencil} onClick={() => setPwFor(r)} />
          <IconButton label={`Hapus akun ${r.address}`} icon={Trash2} onClick={() => setDel(r)} />
        </>} />
      {create && <CreateAccountDialog service={sv} onClose={() => setCreate(false)} />}
      <Dialog open={!!pwFor} title="Ganti kata sandi" onClose={closePw}
        footer={<><Button variant="ghost" onClick={closePw}>Batal</Button><Button variant="primary" onClick={() => { if (newPw.length < 10) { setPwErr('Kata sandi minimal 10 karakter.'); return } toast.show(`Kata sandi ${pwFor?.address} diganti`); closePw() }}>Simpan kata sandi</Button></>}>
        <Field id="pw-new" label="Kata sandi baru" error={pwErr}><TextInput id="pw-new" type="password" autoComplete="new-password" invalid={!!pwErr} value={newPw} onChange={(e) => { setNewPw(e.target.value); setPwErr('') }} /></Field>
      </Dialog>
      <Dialog open={!!del} title={`Hapus ${del?.address ?? ''}?`} onClose={() => setDel(null)}
        footer={<><Button variant="ghost" onClick={() => setDel(null)}>Batal</Button><Button variant="danger" onClick={async () => { if (del) await api.deleteEmailAccount(id, del.id); toast.show('Akun email dihapus'); setDel(null) }}>Hapus akun</Button></>}>
        <p className="text-ink-secondary">Semua email di akun ini ikut terhapus dan tidak bisa dikembalikan.</p>
      </Dialog>
    </>
  )
}

/* ---------------- DNS email ---------------- */

export function EmailDns() {
  const { id, api, version, data: sv } = useService()
  const toast = useToast()
  const { data: records } = useAsync(() => api.getEmailDns(id), [api, id], version)
  const { data: ns } = useAsync(() => (sv?.domainId ? api.getNameservers(sv.domainId) : Promise.resolve(null)), [api, sv?.domainId])
  if (!sv || !records) return <PageSkeleton />
  const missing = records.filter((r) => !r.ok).length
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-title font-semibold">DNS email</h2><p className="text-ink-muted">Pasang rekaman ini di DNS {sv.domain} supaya email bisa dikirim dan diterima.</p></div>
        <div className="flex flex-wrap gap-2">
          {sv.domainId && ns?.mode === 'jagoan' && missing > 0 && <Button variant="secondary" onClick={async () => { await api.applyEmailDns(id); toast.show(`Rekaman email dipasang di DNS ${sv.domain}`) }}>Pasang otomatis</Button>}
          <Button variant="primary" onClick={async () => { const r = await api.checkEmailDns(id); toast.show(r.every((x) => x.ok) ? 'DNS email sudah lengkap' : 'Masih ada rekaman yang belum terpasang', r.every((x) => x.ok) ? 'ok' : 'info') }}>Cek resolve</Button>
        </div>
      </div>
      <DataList<EmailDnsRecord> rows={records} label="Rekaman DNS email" actionsWidth="6rem"
        columns={[
          { header: 'Rekaman', width: '6rem', primary: true, cell: (r) => <><span className="block">{r.label}</span><span className="text-caption font-normal text-ink-muted">{r.type}</span></> },
          { header: 'Nama', width: 'minmax(0,1fr)', cell: (r) => <span className="block truncate font-mono text-mono">{r.name}</span> },
          { header: 'Nilai', width: 'minmax(0,2fr)', cell: (r) => <span className="block truncate font-mono text-mono-sm text-ink-secondary">{r.value}</span> },
          { header: 'Status', width: '7rem', cell: (r) => <Badge tone={r.ok ? 'ok' : 'warn'} dot>{r.ok ? 'Terpasang' : 'Belum'}</Badge> },
        ]}
        actions={(r) => <Button size="sm" variant="ghost" aria-label={`Salin nilai ${r.label}`} onClick={() => { void navigator.clipboard?.writeText(r.value); toast.show(`Nilai ${r.label} disalin`) }}>Salin</Button>} />
    </>
  )
}

/* ---------------- Pengaturan ---------------- */

export function EmailPengaturan() {
  const { id, api, version, data: sv } = useService()
  const toast = useToast()
  const { data: aliases } = useAsync(() => api.listEmailAliases(id), [api, id], version)
  const { data: accounts } = useAsync(() => api.listEmailAccounts(id), [api, id], version)
  const [alias, setAlias] = useState('')
  const [target, setTarget] = useState('')
  const [err, setErr] = useState('')
  if (!sv || !aliases || !accounts) return <PageSkeleton />
  const to = target || accounts[0]?.address || ''
  const add = async () => {
    if (!alias.trim()) { setErr('Isi nama alias dulu.'); return }
    if (!NAME_OK.test(alias.trim())) { setErr('Pakai huruf kecil, angka, titik, atau minus.'); return }
    await api.createEmailAlias(id, { alias: alias.trim(), target: to })
    setAlias('')
    toast.show('Alias ditambahkan')
  }
  return (
    <>
      <h2 className="mb-1 text-title font-semibold">Alias dan penerusan</h2>
      <p className="mb-4 text-ink-muted">Alias meneruskan email ke akun lain tanpa perlu kotak masuk tambahan.</p>
      <Card className="mb-4 max-w-3xl p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
          <Field id="al-name" label="Alias" error={err} hint={`@${sv.domain}`}><TextInput id="al-name" invalid={!!err} value={alias} onChange={(e) => { setAlias(e.target.value); setErr('') }} /></Field>
          <Field id="al-target" label="Teruskan ke"><Select id="al-target" value={to} onChange={(e) => setTarget(e.target.value)}>{accounts.map((a) => <option key={a.id}>{a.address}</option>)}</Select></Field>
          <div className="sm:pt-6"><Button variant="primary" onClick={add}>Tambah alias</Button></div>
        </div>
      </Card>
      {aliases.length > 0 && (
        <DataList<EmailAlias> rows={aliases} label="Alias email" actionsWidth="4rem"
          columns={[
            { header: 'Alias', width: 'minmax(0,1.5fr)', primary: true, cell: (r) => <span className="block truncate">{r.alias}</span> },
            { header: 'Diteruskan ke', width: 'minmax(0,1.5fr)', cell: (r) => <span className="block truncate">{r.target}</span> },
          ]}
          actions={(r) => <IconButton label={`Hapus alias ${r.alias}`} icon={Trash2} onClick={async () => { await api.deleteEmailAlias(id, r.id); toast.show('Alias dihapus') }} />} />
      )}
      <p className="mt-4 text-caption text-ink-muted">Batas ukuran lampiran 25 MB per email.</p>
    </>
  )
}

/* ---------------- Beli email ---------------- */

export function EmailBeliPage() {
  const api = useApi()
  const { data, loading } = useAsync(async () => ({ customer: await api.getCustomer(), domains: await api.listDomains() }), [api])
  const [plan, setPlan] = useState<EmailPlanName | null>(null)
  const [domain, setDomain] = useState('')
  const [other, setOther] = useState('')
  const [years, setYears] = useState(1)
  if (loading || !data) return <PageSkeleton />
  const own = data.domains.filter((d) => d.status === 'aktif').map((d) => d.name)
  const picked = EMAIL_PLANS.find((p) => p.id === plan)
  const chosenDomain = domain === '__lain' ? other.trim() : domain
  const total = (picked?.price ?? 0) * 12 * years
  return (
    <>
      <PageHeader title="Beli email" description="Email dengan nama domain bisnismu sendiri, tanpa iklan." />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <section aria-labelledby="bm-plan"><h2 id="bm-plan" className="mb-3 text-title font-semibold">1. Pilih paket</h2>
            <div role="radiogroup" aria-label="Paket email" className="flex flex-col gap-2">
              {EMAIL_PLANS.map((p) => <RadioOption key={p.id} checked={plan === p.id} onSelect={() => setPlan(p.id)} title={p.name} hint={p.spec} right={<span className="tabular-nums">{formatRupiah(p.price)}<span className="text-caption text-ink-muted">/bln</span></span>} />)}
            </div>
          </section>
          <section aria-labelledby="bm-domain"><h2 id="bm-domain" className="mb-3 text-title font-semibold">2. Pilih domain</h2>
            <div className="flex max-w-md flex-col gap-3">
              <Field id="bm-dom" label="Domain"><Select id="bm-dom" value={domain} onChange={(e) => setDomain(e.target.value)}><option value="">Pilih domain</option>{own.map((d) => <option key={d}>{d}</option>)}<option value="__lain">Domain lain…</option></Select></Field>
              {domain === '__lain' && <Field id="bm-other" label="Nama domain lain"><TextInput id="bm-other" value={other} onChange={(e) => setOther(e.target.value)} placeholder="contoh: tokoku.com" /></Field>}
            </div>
          </section>
          <section aria-labelledby="bm-dur"><h2 id="bm-dur" className="mb-3 text-title font-semibold">3. Pilih durasi</h2>
            <div role="radiogroup" aria-label="Durasi" className="flex flex-col gap-2">
              {[1, 2, 3].map((y) => <RadioOption key={y} checked={years === y} onSelect={() => setYears(y)} title={`${y} tahun`} right={picked && <span className="font-semibold tabular-nums">{formatRupiah(picked.price * 12 * y)}</span>} />)}
            </div>
          </section>
        </div>
        <Card aria-label="Ringkasan pesanan" className="flex flex-col gap-2 p-5 lg:sticky lg:top-4">
          <h2 className="text-title font-semibold">Ringkasan</h2>
          <p className="text-ink-secondary">{picked ? picked.name : 'Belum pilih paket'}</p>
          <p className="text-ink-secondary">{chosenDomain || 'Belum pilih domain'}</p>
          <p className="text-ink-secondary">{years} tahun</p>
          <p className="border-t border-line pt-3 text-heading font-bold tabular-nums">{formatRupiah(total)}</p>
          {picked && chosenDomain ? <LinkButton to="/pesan" variant="primary">Lanjut ke pemesanan</LinkButton> : <p className="text-caption text-ink-muted">Pilih paket dan domain untuk melanjutkan.</p>}
        </Card>
      </div>
    </>
  )
}
