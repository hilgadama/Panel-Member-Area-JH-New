import { ArrowRight, Check, Download, ExternalLink, Plus, Sparkles } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { TODAY } from '../api/fixtures'
import type { AiSite, Invoice, Mailbox, McpToken, Ticket } from '../api/types'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { ResourcePage } from '../components/resource/ResourcePage'
import { Badge, type Tone } from '../components/ui/Badge'
import { Button, LinkButton } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Field, TextArea } from '../components/ui/Field'
import { PageSkeleton } from '../components/ui/Skeleton'
import { ProgressBar } from '../components/ui/ProgressBar'
import { RadioOption } from '../components/ui/RadioOption'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal } from '../lib/format'
import { METHODS, PayAllDialog } from './invoicePages'
import { AI_PLAN } from '../lib/aiBuilder'
import { ProductScene } from '../components/art/ProductScene'

/* ---------------- Email ---------------- */

export function MailboxesPage() {
  const api = useApi()
  return (
    <ResourcePage<Mailbox>
      title="Email" description="Akun email dengan nama domainmu sendiri."
      load={() => api.listMailboxes()} deps={[api]}
      empty={{ kind: 'kosong', title: 'Belum ada akun email', text: 'Buat email bisnis seperti halo@namabisnismu.com.' }}
      create={{
        label: 'Tambah akun email', title: 'Tambah akun email', submit: 'Tambah akun',
        fields: [{ name: 'name', label: 'Nama akun', required: true, placeholder: 'contoh: halo', hint: 'Akan menjadi nama@tokobatiksekar.com' }, { name: 'quota', label: 'Kuota', type: 'select', options: ['5 GB', '10 GB', '25 GB'] }],
        make: (v) => ({ id: `m-${Date.now()}`, address: `${v.name.trim().toLowerCase()}@tokobatiksekar.com`, usedGb: 0, quotaGb: parseInt(v.quota, 10) }),
        toast: (r) => `Akun ${r.address} berhasil dibuat`,
      }}
      columns={[
        { header: 'Alamat email', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.address}</span> },
        { header: 'Pemakaian', width: 'minmax(0,1.5fr)', cell: (r) => <div className="flex flex-col gap-1.5"><ProgressBar value={(r.usedGb / r.quotaGb) * 100} tone={r.usedGb / r.quotaGb > 0.75 ? 'warn' : 'brand'} label={`Pemakaian ${r.address}`} /><span className="text-caption text-ink-muted tabular-nums">{String(r.usedGb).replace('.', ',')} / {r.quotaGb} GB</span></div> },
      ]}
      actions={(r, ctx) => (
        <>
          <Button size="sm" variant="secondary" onClick={() => ctx.toast(`Webmail untuk ${r.address} dibuka (contoh)`)}>Buka webmail</Button>
          <Button size="sm" variant="ghost" onClick={() => ctx.confirmRemove(r, { title: `Hapus ${r.address}?`, text: 'Semua email di akun ini ikut terhapus.', confirm: 'Hapus akun', toast: `Akun ${r.address} dihapus` })}>Hapus</Button>
        </>
      )}
    />
  )
}

/* ---------------- AI Builder ---------------- */

/** Belum berlangganan: satu kartu harga. Tombolnya membuka form order. */
function AiPricing() {
  return (
    <>
      <PageHeader title="AI Builder" description="Ceritakan bisnismu, AI menyiapkan draf website yang bisa kamu ubah sendiri." />
      <Card aria-labelledby="ai-plan-h" className="group grid overflow-hidden md:grid-cols-2">
        <div className="relative flex flex-col gap-3 bg-brand-50 p-6 md:p-8">
          <Badge tone="brand" className="self-start"><Sparkles size={12} aria-hidden="true" />Kamu belum berlangganan</Badge>
          <h2 id="ai-plan-h" className="text-heading font-bold tracking-tight">{AI_PLAN.name}</h2>
          <p className="max-w-md text-ink-secondary">{AI_PLAN.note}</p>
          <div className="my-2 h-36 max-w-xs"><ProductScene kind="hosting" /></div>
          <p className="text-caption text-ink-muted"><b className="text-display-mobile font-bold text-ink tabular-nums">{formatRupiah(AI_PLAN.price)}</b>/bln</p>
          <div className="flex flex-wrap items-center gap-3">
            <LinkButton to="/ai-builder/beli" variant="primary" size="lg">Langganan sekarang<ArrowRight size={18} aria-hidden="true" /></LinkButton>
            <span className="text-caption text-ink-muted">Pilih 1, 12, atau 24 bulan. Hemat hingga 30%.</span>
          </div>
        </div>
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <h3 className="text-title font-semibold">Yang kamu dapat</h3>
          <ul className="flex flex-col gap-3">
            {AI_PLAN.features.map((f) => <li key={f} className="flex items-start gap-3"><span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-pill bg-success-subtle text-success"><Check size={12} strokeWidth={3} /></span>{f}</li>)}
          </ul>
        </div>
      </Card>
    </>
  )
}

const AI_STATUS: Record<AiSite['status'], ReactNode> = {
  'belum-dibuat': <Badge tone="neutral" dot>Belum dibuat</Badge>,
  draf: <Badge tone="brand" dot>Draf</Badge>,
  terbit: <Badge tone="ok" dot>Diterbitkan</Badge>,
}

/** Builder ada di aplikasi terpisah. Tab dibuka dulu saat klik (supaya tidak diblokir browser), lalu diarahkan ke alamat bertoken login. */
function useOpenBuilder() {
  const api = useApi()
  return async (siteId?: string) => {
    const tab = window.open('', '_blank')
    const url = await api.builderLoginUrl(siteId)
    if (tab) { tab.opener = null; tab.location.href = url } else window.location.assign(url)
  }
}

/** Website AI Builder yang sudah dibayar. Kosong berarti belum berlangganan, jadi yang tampil kartu harga. */
export function AiBuilderPage() {
  const api = useApi()
  const { version } = useApiContext()
  const openBuilder = useOpenBuilder()
  const { data: sites } = useAsync(() => api.listAiSites(), [api], version)
  if (!sites) return <PageSkeleton />
  if (sites.length === 0) return <AiPricing />
  return (
    <>
      <PageHeader title="AI Builder" description="Website yang kamu buat dengan AI. Desain dan isinya diatur di AI Builder, langsung masuk tanpa login lagi."
        actions={<LinkButton to="/ai-builder/beli" variant="primary"><Plus size={16} aria-hidden="true" />Tambah AI Builder</LinkButton>} />
      <DataList label="Website AI Builder" rows={sites} actionsWidth="11rem"
        columns={[
          { header: 'Website', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="min-w-0"><span className="block truncate">{r.name}</span><span className="flex min-w-0 items-center gap-1.5 text-caption font-normal text-ink-muted"><span className="truncate">{r.domain}</span>{r.domain.endsWith('.jagoanbuilder.id') && <Badge tone="neutral">Sementara</Badge>}</span></span> },
          { header: 'Status', cell: (r) => AI_STATUS[r.status] },
          { header: 'Berlaku sampai', cell: (r) => <span className="tabular-nums">{formatTanggal(r.until)}</span> },
        ]}
        actions={(r) => (
          <Button size="sm" variant="secondary" aria-label={`${r.status === 'belum-dibuat' ? 'Mulai buat' : 'Edit'} ${r.name} di AI Builder`} onClick={() => openBuilder(r.id)}>
            {r.status === 'belum-dibuat' ? 'Mulai buat' : 'Edit di Builder'}<ExternalLink size={14} aria-hidden="true" />
          </Button>
        )} />
    </>
  )
}

/* ---------------- Tagihan ---------------- */

function PayDialog({ open, invoices, onClose }: { open: boolean; invoices: Invoice[]; onClose: () => void }) {
  const api = useApi()
  const toast = useToast()
  const navigate = useNavigate()
  const [method, setMethod] = useState('qris')
  const [busy, setBusy] = useState(false)
  const total = invoices.reduce((t, i) => t + i.amount, 0)
  const pay = async () => {
    setBusy(true)
    await api.payInvoices(invoices.map((i) => i.id))
    setBusy(false)
    const opened = invoices.find((i) => i.opens)?.opens
    onClose()
    if (opened) {
      toast.show(`Pembayaran diterima. ${opened.label} sudah aktif.`)
      navigate(opened.to)
    } else toast.show('Pembayaran diterima. Terima kasih!')
  }
  return (
    <Dialog open={open} title="Bayar tagihan" description={`${invoices.length} tagihan`} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" disabled={busy} onClick={pay}>{busy ? 'Memproses…' : 'Bayar sekarang'}</Button></>}>
      <div className="flex flex-col gap-4 pb-2">
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {invoices.map((i) => <li key={i.id} className="flex justify-between gap-3"><span className="text-ink-secondary">{i.number}</span><span className="tabular-nums">{formatRupiah(i.amount)}</span></li>)}
          <li className="mt-1 flex justify-between gap-3 border-t border-line pt-2.5"><b>Total</b><b className="text-title tabular-nums">{formatRupiah(total)}</b></li>
        </ul>
        <div role="radiogroup" aria-label="Metode pembayaran" className="flex flex-col gap-2">
          {METHODS.map((m) => <RadioOption key={m.id} checked={method === m.id} onSelect={() => setMethod(m.id)} title={m.title} hint={m.hint} />)}
        </div>
      </div>
    </Dialog>
  )
}

function PayAllButton({ invoices, label, defaultOpen }: { invoices: Invoice[]; label: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  return <><Button size={defaultOpen === undefined ? 'sm' : 'md'} variant="primary" onClick={() => setOpen(true)}>{label}</Button>{open && <PayAllDialog invoices={invoices} onClose={() => setOpen(false)} />}</>
}

/** Dialog bayar yang langsung terbuka untuk satu tagihan, dipakai setelah memesan layanan baru (?bayar=<id>). */
function AutoPay({ invoice }: { invoice: Invoice }) {
  const [open, setOpen] = useState(true)
  return <PayDialog open={open} invoices={[invoice]} onClose={() => setOpen(false)} />
}

export function TagihanPage() {
  const api = useApi()
  const { version } = useApiContext()
  const [params] = useSearchParams()
  const payAll = params.get('bayar') === 'semua'
  const payOne = params.get('bayar') && !payAll ? params.get('bayar') : null
  const overdue = (i: Invoice) => i.status === 'belum-dibayar' && i.dueDate < TODAY
  return (
    <ResourcePage<Invoice>
      title="Tagihan" description="Bayar tagihan dan unduh faktur layananmu."
      load={() => api.listInvoices()} deps={[api]} revalidateKey={version}
      selectLabel="Status"
      tabs={[{ id: 'semua', label: 'Semua status' }, { id: 'belum', label: 'Belum dibayar' }, { id: 'lunas', label: 'Lunas' }]}
      filter={(r, t) => t === 'semua' || (t === 'belum' ? r.status === 'belum-dibayar' : r.status === 'lunas')}
      empty={{ kind: 'kosong', title: 'Belum ada tagihan', text: 'Tagihan muncul di sini setelah kamu memesan layanan.' }}
      headerActions={(rows) => {
        const open = rows.filter((r) => r.status === 'belum-dibayar')
        return open.length > 0 ? <PayAllButton invoices={open} label={`Bayar semua (${open.length})`} defaultOpen={payAll} /> : null
      }}
      before={(rows) => {
        const open = rows.filter((r) => r.status === 'belum-dibayar')
        const target = payOne ? open.find((r) => r.id === payOne) : undefined
        return (
          <>
          {target && <AutoPay key={target.id} invoice={target} />}
          <Card aria-label="Ringkasan tagihan" className="mb-4 flex flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4">
            <div><p className="text-caption text-ink-muted">Belum dibayar</p><p className="text-heading font-bold tabular-nums">{formatRupiah(open.reduce((t, i) => t + i.amount, 0))}</p></div>
            <div><p className="text-caption text-ink-muted">Lewat jatuh tempo</p><p className="text-heading font-bold tabular-nums">{rows.filter(overdue).length}</p></div>
          </Card>
          </>
        )
      }}
      columns={[
        { header: 'Nomor tagihan', width: 'minmax(0,2fr)', primary: true, cell: (r) => <><span className="block tabular-nums">{r.number}</span><span className="block truncate text-caption font-normal text-ink-muted">{r.description}</span></> },
        { header: 'Status', cell: (r) => r.status === 'lunas' ? <Badge tone="ok" dot>Lunas</Badge> : overdue(r) ? <Badge tone="crit" dot>Lewat jatuh tempo</Badge> : <Badge tone="warn" dot>Belum dibayar</Badge> },
        { header: 'Jatuh tempo', cell: (r) => <span className={overdue(r) ? 'tabular-nums text-critical' : 'tabular-nums'}>{formatTanggal(r.dueDate)}</span> },
        { header: 'Jumlah', cell: (r) => <span className="tabular-nums">{formatRupiah(r.amount)}</span> },
      ]}
      actions={(r, ctx) => r.status === 'belum-dibayar'
        ? <LinkButton to={`/akun/tagihan/${r.id}`} size="sm" variant="secondary" aria-label={`Bayar ${r.number}`}>Bayar</LinkButton>
        : <Button size="sm" variant="ghost" aria-label={`Unduh faktur ${r.number}`} onClick={() => ctx.toast(`Faktur ${r.number} diunduh (contoh)`)}><Download size={14} aria-hidden="true" />Faktur</Button>}
    />
  )
}

/* ---------------- Tiket bantuan ---------------- */

const AWAIT: Record<Ticket['awaiting'], { tone: Tone; label: string }> = { pelanggan: { tone: 'brand', label: 'Menunggu balasanmu' }, cs: { tone: 'info', label: 'Menunggu CS' }, selesai: { tone: 'neutral', label: 'Selesai' } }

function TicketView({ t, onToast }: { t: Ticket; onToast: (m: string) => void }) {
  const [open, setOpen] = useState(false)
  const [reply, setReply] = useState('')
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>Lihat</Button>
      <Dialog open={open} title={t.subject} description={`${t.number} · ${t.category}`} onClose={() => setOpen(false)}
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Tutup</Button><Button variant="primary" disabled={!reply.trim()} onClick={() => { onToast('Balasan terkirim ke CS'); setReply(''); setOpen(false) }}>Kirim balasan</Button></>}>
        <div className="flex flex-col gap-3 pb-2">
          <div className="rounded-md border border-line bg-surface-subtle p-3"><p className="text-caption text-ink-muted">Pesan kamu</p><p>{t.message}</p></div>
          <Field id={`bal-${t.id}`} label="Balasan"><TextArea id={`bal-${t.id}`} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Tulis balasan…" /></Field>
        </div>
      </Dialog>
    </>
  )
}

export function TiketPage() {
  const api = useApi()
  const { version } = useApiContext()
  return (
    <ResourcePage<Ticket>
      title="Tiket bantuan" description="Riwayat dan status permintaan bantuanmu."
      load={() => api.listTickets()} deps={[api]} revalidateKey={version}
      empty={{ kind: 'kosong', title: 'Belum ada tiket', text: 'Butuh bantuan? Buka tiket, tim kami balas secepatnya.' }}
      create={{
        label: 'Buka tiket baru', title: 'Buka tiket baru', submit: 'Kirim tiket',
        fields: [
          { name: 'subject', label: 'Subjek', required: true, placeholder: 'contoh: Website tidak bisa diakses' },
          { name: 'category', label: 'Kategori', type: 'select', options: ['Hosting', 'Domain', 'Email', 'Tagihan', 'Lainnya'] },
          { name: 'message', label: 'Ceritakan masalahnya', type: 'textarea', required: true },
        ],
        make: (v) => api.createTicket({ subject: v.subject, category: v.category, message: v.message }),
        toast: (r) => `Tiket ${r.number} dikirim`,
      }}
      columns={[
        { header: 'Subjek', width: 'minmax(0,2fr)', primary: true, cell: (r) => <><span className="block truncate">{r.subject}</span><span className="text-caption font-normal text-ink-muted">{r.number} · {r.category}</span></> },
        { header: 'Status', cell: (r) => <Badge tone={AWAIT[r.awaiting].tone} dot>{AWAIT[r.awaiting].label}</Badge> },
        { header: 'Keterangan', width: 'minmax(0,1.4fr)', cell: (r) => <span className="text-ink-muted">{r.note}</span> },
      ]}
      actions={(r, ctx) => <TicketView t={r} onToast={ctx.toast} />}
    />
  )
}

/* ---------------- Integrasi ---------------- */

export function IntegrasiPage() {
  const api = useApi()
  return (
    <ResourcePage<McpToken>
      title="Integrasi" description="Token MCP untuk menghubungkan alat AI ke akun Jagoan Hosting."
      load={() => api.listTokens()} deps={[api]}
      empty={{ kind: 'kosong', title: 'Belum ada token', text: 'Buat token untuk mengakses kemampuan MCP dari alat kamu.' }}
      create={{
        label: 'Buat token', title: 'Buat token MCP', description: 'Nama membantumu mengenali di mana token dipakai.', submit: 'Buat token',
        fields: [{ name: 'name', label: 'Nama token', required: true, placeholder: 'contoh: laptop-kerja' }],
        make: (v) => ({ id: `k-${Date.now()}`, name: v.name, lastUsed: null }),
        toast: (r) => `Token ${r.name} dibuat`,
        reveal: () => ({ title: 'Simpan tokenmu sekarang', text: 'Token ini hanya ditampilkan sekali. Salin dan simpan di tempat aman.', value: `jh_mcp_${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 14)}` }),
      }}
      columns={[
        { header: 'Nama token', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="font-mono text-mono">{r.name}</span> },
        { header: 'Terakhir dipakai', cell: (r) => <span className="text-ink-muted">{r.lastUsed ?? 'Belum digunakan'}</span> },
      ]}
      actions={(r, ctx) => <Button size="sm" variant="secondary" onClick={() => ctx.confirmRemove(r, { title: `Cabut akses ${r.name}?`, text: 'Alat yang memakai token ini tidak bisa lagi mengakses akunmu.', confirm: 'Cabut akses', toast: `Akses ${r.name} dicabut` })}>Cabut akses</Button>}
      after={
        <Card aria-labelledby="panduan-h" className="mt-6">
          <CardHeader id="panduan-h" title="Cara memakai token" />
          <ol className="m-0 flex list-decimal flex-col gap-2 border-t border-line py-4 pl-10 pr-5 text-ink-secondary">
            <li>Buat token dan salin nilainya.</li>
            <li>Tambahkan server MCP Jagoan Hosting di pengaturan alat AI-mu.</li>
            <li>Tempel token sebagai kunci akses, lalu mulai bertanya tentang layananmu.</li>
          </ol>
        </Card>
      }
    />
  )
}

