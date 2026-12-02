import { AlertTriangle, Bell, Check, ChevronRight, Globe, Mail, MessageCircle, Search, Server, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { homeCondition, sortAttention, sortServices } from '../api/derive'
import { TODAY } from '../api/fixtures'
import type { AttentionItem, Customer, Invoice, Service, ServiceStatus, Ticket } from '../api/types'
import { useAsync } from '../api/useAsync'
import { Illustration, IllustrationWell } from '../components/art/Illustration'
import { useChat } from '../components/layout/ChatWidget'
import { Badge, type Tone } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { Button, LinkButton } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Field, TextInput } from '../components/ui/Field'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Skeleton } from '../components/ui/Skeleton'
import { SegmentedTabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal, greeting } from '../lib/format'

export const STATUS_TONE: Record<ServiceStatus, Tone> = { aktif: 'ok', 'menunggu-pembayaran': 'warn', 'menunggu-data': 'info', berhenti: 'crit', berakhir: 'neutral' }
const KIND_ICON = { web: Server, domain: Globe, mail: Mail } as const
const ATT_BADGE: Record<AttentionItem['kind'], { tone: Tone; label: string }> = {
  berhenti: { tone: 'crit', label: 'Berhenti' }, kuota: { tone: 'warn', label: 'Kuota' }, dokumen: { tone: 'info', label: 'Dokumen' }, 'jatuh-tempo': { tone: 'warn', label: 'Jatuh tempo' },
}

type HomeData = { customer: Customer; services: Service[]; invoices: Invoice[]; tickets: Ticket[]; attention: AttentionItem[] }

export function Ringkasan() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync<HomeData>(async () => {
    const [customer, services, invoices, tickets, attention] = await Promise.all([api.getCustomer(), api.listServices(), api.listInvoices(), api.listTickets(), api.listAttention()])
    return { customer, services, invoices, tickets, attention: sortAttention(attention) }
  }, [api], version)
  if (loading || !data) return <HomeSkeleton />
  return homeCondition(data.services, data.invoices) === 'baru' ? <HomeBaru customer={data.customer} /> : <HomeAktif data={data} />
}

function HomeSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2"><Skeleton className="h-7 w-72 max-w-full" /><Skeleton className="h-4 w-96 max-w-full" /></div>
      <Skeleton className="h-16 rounded-sm" />
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2"><Skeleton className="h-52 rounded-lg" /><Skeleton className="h-80 rounded-lg" /></div>
        <div className="flex flex-col gap-4"><Skeleton className="h-52 rounded-lg" /><Skeleton className="h-36 rounded-lg" /></div>
      </div>
    </div>
  )
}

/* ---------------- Kondisi 1: belum punya layanan ---------------- */

function HomeBaru({ customer }: { customer: Customer }) {
  const toast = useToast()
  const chat = useChat()
  const [notify, setNotify] = useState(false)
  const [q, setQ] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const search = (e: FormEvent) => {
    e.preventDefault()
    const name = q.trim().toLowerCase().replace(/\s+/g, '').replace(/\..*$/, '')
    setResult(name ? `${name}.com` : null)
  }
  return (
    <div className="flex flex-col gap-6">
      <div><h1 className="text-heading font-bold tracking-tight">Halo, {customer.firstName}</h1><p className="mt-1 text-ink-muted">Akunmu sudah siap. Mau mulai dari mana hari ini?</p></div>

      <Card aria-labelledby="acc-h" className="flex flex-wrap items-center gap-x-6 gap-y-4 py-3.5 pl-5 pr-4">
        <div className="flex min-w-56 flex-1 flex-col gap-2">
          <div className="flex items-baseline gap-2"><h2 id="acc-h" className="font-bold">Lengkapi akunmu</h2><span className="text-caption text-ink-muted tabular-nums">1 dari 3 selesai</span></div>
          <div className="max-w-60"><ProgressBar value={33} tone="ok" label="Kelengkapan akun" /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="ok" className="h-8 px-3"><Check size={14} strokeWidth={2.4} aria-hidden="true" />Email terverifikasi</Badge>
          <LinkButton to="/profil" variant="secondary" size="sm">Isi data penagihan<ChevronRight size={14} aria-hidden="true" /></LinkButton>
          <LinkButton to="/profil?tab=keamanan" variant="secondary" size="sm">Aktifkan verifikasi 2 langkah<ChevronRight size={14} aria-hidden="true" /></LinkButton>
        </div>
      </Card>

      <section aria-labelledby="mulai-h" className="flex flex-col gap-3">
        <h2 id="mulai-h" className="text-title font-semibold">Mulai dari sini</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Card className="flex flex-col p-2">
            <IllustrationWell kind="hosting" />
            <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-4">
              <h3 className="text-title font-semibold">Onlinekan website</h3>
              <p className="text-ink-muted">Web hosting untuk website bisnis, blog, dan toko online. SSL dan backup harian sudah termasuk.</p>
              <p className="text-caption text-ink-muted">mulai <b className="text-body text-ink tabular-nums">Rp 25.000</b>/bln</p>
              <div className="mt-auto pt-3"><LinkButton to="/pesan" variant="secondary">Pilih paket hosting</LinkButton></div>
            </div>
          </Card>
          <Card className="flex flex-col p-2">
            <IllustrationWell kind="domain" />
            <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-4">
              <h3 className="text-title font-semibold">Cari nama domain</h3>
              <p className="text-ink-muted">Daftar domain baru atau pindahkan yang sudah kamu punya. Domain .id mulai Rp 35.000/thn.</p>
              <form onSubmit={search} className="mt-auto flex flex-col gap-2 pt-3">
                <Field id="cari-domain" label="Nama domain" className="[&>label]:sr-only">
                  <div className="flex h-10 items-center gap-2 rounded-sm border border-line-strong bg-surface pl-3 pr-1 focus-within:border-brand-500 max-md:h-12">
                    <Search size={16} aria-hidden="true" className="text-ink-muted" />
                    <TextInput id="cari-domain" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik nama domain…" className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 focus:ring-0" />
                    <Button type="submit" variant="primary" size="sm">Cari</Button>
                  </div>
                </Field>
                {result && (
                  <div className="flex items-center justify-between gap-2 rounded-sm border border-success-border bg-success-subtle px-3 py-2">
                    <span className="min-w-0"><b className="block truncate">{result}</b><span className="text-caption text-success">Tersedia</span></span>
                    <LinkButton to="/pesan" variant="secondary" size="sm">Pesan domain</LinkButton>
                  </div>
                )}
                <Link to="/pesan" className="inline-flex items-center gap-1 text-caption-strong font-bold text-brand-700">Pindahkan domain dari tempat lain<ChevronRight size={12} aria-hidden="true" /></Link>
              </form>
            </div>
          </Card>
          <Card className="flex flex-col p-2 md:max-xl:col-span-2 xl:col-span-1">
            <IllustrationWell kind="vps" />
            <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-4">
              <h3 className="text-title font-semibold">Cloud VPS</h3>
              <p className="text-ink-muted">Server sendiri dengan akses root untuk aplikasi dan traffic tinggi. Sedang kami siapkan di panel.</p>
              <div className="mt-auto pt-3">
                <Button disabled={notify} onClick={() => { setNotify(true); toast.show('Kami kabari kamu saat Cloud VPS tersedia') }}>
                  <Bell size={16} aria-hidden="true" />{notify ? 'Kamu akan dikabari' : 'Kabari aku saat tersedia'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card aria-labelledby="ai-h" className="flex flex-wrap items-center gap-2 p-2 pl-5 lg:col-span-2">
          <div className="flex min-w-60 flex-1 flex-col gap-1.5 py-3">
            <Badge tone="brand" className="self-start">Baru</Badge>
            <h2 id="ai-h" className="text-title font-semibold">Belum punya website? Bikin pakai AI Builder</h2>
            <p className="text-ink-muted">Ceritakan bisnismu dalam beberapa kalimat. AI menyiapkan draf website yang bisa kamu ubah sendiri.</p>
            <div className="pt-2"><LinkButton to="/ai-builder" variant="secondary"><Sparkles size={16} aria-hidden="true" />Coba AI Builder</LinkButton></div>
          </div>
          <div className="h-36 w-60 max-md:hidden"><IllustrationWell kind="ai" className="h-full" /></div>
        </Card>
        <Card aria-labelledby="bantu-h" className="flex flex-col gap-1.5 p-5">
          <h2 id="bantu-h" className="text-title font-semibold">Bingung pilih yang mana?</h2>
          <p className="text-ink-muted">Ceritakan kebutuhanmu, tim kami bantu pilihkan paket yang pas.</p>
          <div className="mt-2.5 flex flex-col gap-0.5">
            <Button variant="ghost" size="sm" className="justify-start" onClick={() => chat.setOpen(true)}><MessageCircle size={16} aria-hidden="true" />Chat dengan CS</Button>
            <LinkButton to="/tiket" variant="ghost" size="sm" className="justify-start">Buka tiket bantuan</LinkButton>
            <Button variant="ghost" size="sm" className="justify-start" onClick={() => toast.show('Panduan belum tersedia di tampilan contoh ini', 'info')}>Lihat panduan</Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ---------------- Kondisi 2: sudah punya layanan ---------------- */

function HomeAktif({ data }: { data: HomeData }) {
  const toast = useToast()
  const chat = useChat()
  const [tab, setTab] = useState('all')
  const unpaid = data.invoices.filter((i) => i.status === 'belum-dibayar').sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const overdue = unpaid.filter((i) => i.dueDate < TODAY)
  const total = unpaid.reduce((t, i) => t + i.amount, 0)
  const todo = (overdue.length > 0 ? 1 : 0) + data.attention.length
  const sorted = sortServices(data.services)
  const counts = { all: sorted.length, web: sorted.filter((s) => s.kind === 'web').length, domain: sorted.filter((s) => s.kind === 'domain').length, mail: sorted.filter((s) => s.kind === 'mail').length }
  const filtered = sorted.filter((s) => tab === 'all' || s.kind === tab)
  const shown = filtered.slice(0, 5)
  const waiting = data.tickets.find((t) => t.awaiting === 'pelanggan')
  const now = new Date()
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-heading font-bold tracking-tight">{greeting(now)}, {data.customer.firstName}</h1>
        <p className="mt-1 text-ink-muted">{todo > 0 ? `Ada ${todo} hal yang perlu kamu urus. Layanan lainnya berjalan normal.` : 'Semua layananmu berjalan normal.'}</p>
      </div>

      {overdue.length > 0 && (
        <Banner tone="warn" icon={<AlertTriangle size={20} strokeWidth={1.8} aria-hidden="true" />} title={`${overdue.length} tagihan sudah lewat jatuh tempo`}
          actions={<><LinkButton to="/tagihan" variant="ghost" size="sm">Lihat tagihan</LinkButton><LinkButton to="/tagihan?bayar=semua" variant="primary" size="sm">Bayar sekarang</LinkButton></>}>
          Total {unpaid.length} tagihan belum dibayar <b className="text-ink tabular-nums">{formatRupiah(total)}</b>. Bayar sekarang supaya layananmu tidak dihentikan sementara.
        </Banner>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
          {data.attention.length > 0 && (
            <Card aria-labelledby="todo-h">
              <CardHeader id="todo-h" title="Perlu kamu urus" action={<span className="text-caption text-ink-muted tabular-nums">{data.attention.length} hal</span>} />
              <ul className="m-0 list-none p-0">
                {data.attention.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line px-5 py-3.5">
                    <Badge tone={ATT_BADGE[a.kind].tone} className="w-20 justify-center">{ATT_BADGE[a.kind].label}</Badge>
                    <div className="min-w-48 flex-1"><b className="font-semibold">{a.title}</b><p className="text-caption text-ink-muted">{a.detail}</p></div>
                    <LinkButton to={a.href} variant="secondary" size="sm">{a.actionLabel}</LinkButton>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card aria-labelledby="svc-h">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <h2 id="svc-h" className="text-title font-semibold">Layanan kamu</h2>
              <SegmentedTabs label="Filter layanan" value={tab} onChange={setTab} tabs={[
                { id: 'all', label: 'Semua', count: counts.all }, { id: 'web', label: 'Website & Hosting', count: counts.web },
                { id: 'domain', label: 'Domain', count: counts.domain }, { id: 'mail', label: 'Email', count: counts.mail },
              ]} />
            </div>
            <div>
              {shown.map((s) => {
                const Icon = KIND_ICON[s.kind]
                return (
                  <Link key={s.id} to={s.href} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 py-3 text-ink hover:bg-surface-subtle">
                    <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-brand-50 text-brand-500"><Icon size={16} aria-hidden="true" /></span>
                    <span className="min-w-40 flex-[2_1_0%]"><b className="block truncate font-semibold">{s.name}</b><span className="text-caption text-ink-muted">{s.meta}</span></span>
                    <span className="flex-[1.2_1_0%]"><Badge tone={STATUS_TONE[s.status]} dot>{s.statusLabel}</Badge></span>
                    <span className="flex-1 text-caption text-ink-muted tabular-nums">{s.until ? formatTanggal(s.until) : s.status === 'menunggu-pembayaran' ? 'Aktif setelah dibayar' : 'Belum aktif'}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-brand-700">{s.action}<ChevronRight size={14} aria-hidden="true" /></span>
                  </Link>
                )
              })}
              <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
                <span className="text-caption text-ink-muted">Menampilkan {shown.length} dari {filtered.length} layanan</span>
                <Link to="/hosting" className="inline-flex items-center gap-1 font-bold text-brand-700">Lihat semua<ChevronRight size={14} aria-hidden="true" /></Link>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card aria-labelledby="bill-h">
            <CardHeader id="bill-h" title="Tagihan" action={<Link to="/tagihan" className="font-bold text-brand-700">Semua</Link>} />
            {unpaid.length > 0 ? (
              <>
                <div className="px-5 pb-3.5"><p className="text-caption text-ink-muted">Belum dibayar</p><p className="text-heading font-bold tabular-nums">{formatRupiah(total)}</p></div>
                {unpaid.slice(0, 3).map((i) => (
                  <Link key={i.id} to="/tagihan" className="flex items-center gap-3 border-t border-line px-5 py-3 text-ink hover:bg-surface-subtle">
                    <span className="min-w-0 flex-1"><b className="block font-semibold tabular-nums">{i.number}</b>
                      <span className={i.dueDate < TODAY ? 'text-caption text-critical' : 'text-caption text-ink-muted'}>{i.dueDate < TODAY ? `Lewat jatuh tempo · ${formatTanggal(i.dueDate).slice(0, -5)}` : `Jatuh tempo ${formatTanggal(i.dueDate).slice(0, -5)}`}</span></span>
                    <span className="tabular-nums">{formatRupiah(i.amount)}</span>
                  </Link>
                ))}
                <div className="flex items-center justify-between gap-2 rounded-b-lg border-t border-line bg-surface-subtle px-5 py-3">
                  <span className="text-caption">Perpanjang otomatis nonaktif</span>
                  <button type="button" onClick={() => toast.show('Perpanjang otomatis diatur per layanan di halaman Kelola', 'info')} className="cursor-pointer border-0 bg-transparent p-0 text-caption-strong font-bold text-brand-700">Aktifkan</button>
                </div>
              </>
            ) : <p className="px-5 pb-5 text-ink-muted">Tidak ada tagihan yang menunggu dibayar.</p>}
          </Card>

          <Card aria-labelledby="tkt-h">
            <CardHeader id="tkt-h" title="Tiket bantuan" action={<Link to="/tiket" className="font-bold text-brand-700">Semua</Link>} />
            {waiting ? (
              <Link to="/tiket" className="flex items-center gap-3 border-t border-line px-5 py-3 text-ink hover:bg-surface-subtle">
                <span className="min-w-0 flex-1"><b className="block font-semibold">{waiting.subject}</b><span className="text-caption text-ink-muted">{waiting.number} · {waiting.note.toLowerCase()}</span></span>
                <Badge tone="brand">Balas</Badge>
              </Link>
            ) : <p className="px-5 pb-3 text-ink-muted">Tidak ada tiket yang menunggu balasanmu.</p>}
            <div className="flex gap-2 border-t border-line px-5 py-3">
              <LinkButton to="/tiket" variant="secondary" size="sm" className="flex-1">Buka tiket baru</LinkButton>
              <Button variant="ghost" size="sm" className="flex-1" onClick={() => chat.setOpen(true)}><MessageCircle size={16} aria-hidden="true" />Chat CS</Button>
            </div>
          </Card>

          <Card aria-labelledby="ai-h2" className="overflow-hidden p-2">
            <div className="h-28 overflow-hidden rounded-sm border border-line bg-surface-subtle"><Illustration kind="ai" /></div>
            <div className="flex flex-col gap-1.5 px-3 pb-3 pt-4">
              <Badge tone="brand" className="self-start">Baru</Badge>
              <h2 id="ai-h2" className="text-title font-semibold">Bikin website baru pakai AI Builder</h2>
              <p className="text-ink-muted">Pasang langsung di hosting yang sudah kamu punya.</p>
              <div className="pt-2"><LinkButton to="/ai-builder" variant="secondary" size="sm">Coba sekarang</LinkButton></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
