import { ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { homeCondition, sortAttention } from '../api/derive'
import { TODAY } from '../api/fixtures'
import type { Announcement, AttentionItem, Customer, HostingApp, Invoice, Service, ServiceStatus, Ticket } from '../api/types'
import { useAsync } from '../api/useAsync'
import { Badge, type Tone } from '../components/ui/Badge'
import { ServiceThumb, thumbKind } from '../components/art/ServiceThumb'
import { cn } from '../components/ui/cn'
import { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { SegmentedTabs } from '../components/ui/Tabs'
import { accountProgress } from '../lib/account'
import { formatRupiah, formatTanggal } from '../lib/format'
import { sapaanAktif } from '../lib/sapaan'
import { groupServices, sortByUrgency, statusOf, type ServiceGroup } from '../lib/serviceGroups'
import { Pagination } from '../components/ui/Pagination'
import { HomeBaru } from './HomeBaru'
import { AnnouncementCard, fromAttention, NoticeStack, overdueIcon, type Notice } from './HomeNotices'
import { PromoCarousel } from './PromoCarousel'
import { saranIntro, saranLayanan } from '../lib/saranLayanan'
import { SaranSlider } from './HomeSaran'

export const STATUS_TONE: Record<ServiceStatus, Tone> = { aktif: 'ok', 'akan-terminated': 'crit', 'menunggu-pembayaran': 'warn', 'menunggu-data': 'info', berhenti: 'crit', berakhir: 'neutral' }

type HomeData = { customer: Customer; services: Service[]; invoices: Invoice[]; tickets: Ticket[]; attention: AttentionItem[]; announcements: Announcement[]; apps: Record<string, HostingApp[]>; hostingInfo: Record<string, { name: string; plan: string }> }

export function Ringkasan() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync<HomeData>(async () => {
    const [customer, services, invoices, tickets, attention, announcements, all, hostings] = await Promise.all([api.getCustomer(), api.listServices(), api.listInvoices(), api.listTickets(), api.listAttention(), api.listAnnouncements(), api.listAllApps(), api.listHostings()])
    const apps: Record<string, HostingApp[]> = {}
    for (const a of all) (apps[a.hostingId] ??= []).push(a)
    return { customer, services, invoices, tickets, attention: sortAttention(attention), announcements, apps, hostingInfo: Object.fromEntries(hostings.map((h) => [h.id, { name: h.serviceName ?? '', plan: h.plan }])) }
  }, [api], version)
  if (loading || !data) return <HomeSkeleton />
  return homeCondition(data.services, data.invoices) === 'baru' ? <HomeBaru firstName={data.customer.firstName} /> : <HomeAktif data={data} />
}

function HomeSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2"><Skeleton className="h-7 w-72 max-w-full" /><Skeleton className="h-4 w-96 max-w-full" /></div>
      <Skeleton className="h-16 rounded-sm" />
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2"><Skeleton className="h-80 rounded-lg" /></div>
        <Skeleton className="h-52 rounded-lg" />
      </div>
      <Skeleton className="h-52 rounded-lg" />
    </div>
  )
}

const TABS: { id: 'all' | 'ai' | Service['kind']; label: string }[] = [
  { id: 'all', label: 'Semua' }, { id: 'web', label: 'Hosting' }, { id: 'domain', label: 'Domain' }, { id: 'mail', label: 'Email' }, { id: 'vps', label: 'VPS' }, { id: 'ai', label: 'AI Builder' },
]

function untilText(s: Service) {
  return s.until ? formatTanggal(s.until) : s.status === 'menunggu-pembayaran' ? 'Aktif setelah dibayar' : 'Belum aktif'
}

/** Website AI Builder: layanan web tanpa hosting sendiri yang dikelola di menu AI Builder. */
const isAi = (s: Service) => s.kind === 'web' && !s.hostingId && s.href === '/ai-builder'

function KindRow({ s, usedBy }: { s: Service; usedBy?: string }) {
  if (s.hostingId) return null
  const meta = s.kind === 'domain' ? (usedBy ? `${s.meta} · dipakai ${usedBy}` : `${s.meta} · belum ada hosting`) : s.meta
  return <li className="row-line"><ServiceRow s={s} name={s.name} meta={meta} thumb={<ServiceThumb kind={thumbKind(s)} name={s.name} />} /></li>
}

/** Satu baris layanan. Tautan judul menutupi seluruh baris, jadi tombol di dalamnya (buka daftar website) tetap bisa diklik. */
function ServiceRow({ s, name, meta, thumb, toggle }: { s: Service; name: string; meta?: string; thumb: ReactNode; toggle?: ReactNode }) {
  return (
    <div className="relative flex items-center gap-x-4 gap-y-2 px-5 py-3 text-ink hover:bg-surface-subtle max-sm:flex-wrap">
      {thumb}
      <span className="min-w-0 flex-[2_1_0%] max-sm:min-w-40">
        <Link to={s.href} className="block truncate font-semibold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-sm focus-visible:after:ring-2 focus-visible:after:ring-brand-500">{name}</Link>
        {meta && <span className="block truncate text-caption text-ink-muted">{meta}</span>}
      </span>
      <span className="flex-[1.2_1_0%] max-sm:flex-none"><Badge tone={STATUS_TONE[s.status]} dot>{s.statusLabel}</Badge></span>
      <span className="flex-1 whitespace-nowrap text-caption text-ink-muted tabular-nums max-sm:flex-none">{untilText(s)}</span>
      <span className="w-28 max-md:w-auto">{toggle}</span>
      <span aria-hidden="true" className="inline-flex w-20 items-center justify-end gap-1 whitespace-nowrap font-bold text-brand-700 max-md:w-auto">{s.action}<ChevronRight size={14} /></span>
    </div>
  )
}

const SITE_LIMIT = 4

/** Website di dalam hosting: tanpa status tagihan, karena itu milik hostingnya. */
function SiteRow({ app, hostingId, root }: { app: HostingApp; hostingId: string; root: string }) {
  const role = app.domain === root ? 'Website utama' : app.domain.endsWith(`.${root}`) ? 'Subdomain' : /\.xcube\.id$/.test(app.domain) ? 'Alamat sementara' : 'Domain tambahan'
  const kind = app.tech === 'CMS' && app.app ? app.app : app.tech
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <ServiceThumb small kind="site" name={app.domain} src={app.screenshot} />
      <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{app.domain}</b><span className="block truncate text-caption text-ink-muted">{role} · {kind}</span></span>
      {app.status === 'deploy' && <Badge tone="info" dot>Sedang deploy</Badge>}
      <LinkButton to={`/hosting/${hostingId}/website/${app.id}`} variant="secondary" size="sm" aria-label={`Kelola ${app.domain}`}>Kelola</LinkButton>
    </div>
  )
}

type HostingInfo = { name: string; plan: string }

/** Baris hosting dengan daftar website yang bisa dibuka-tutup. */
function HostingRows({ g, info }: { g: ServiceGroup; info?: HostingInfo }) {
  const [open, setOpen] = useState(false)
  const h = g.head
  const panel = `sites-${g.id}`
  const toggle = g.sites.length > 0 && (
    <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}
      className={cn('relative z-10 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pill border px-3 text-caption-strong font-bold transition-colors', open ? 'border-ink bg-ink text-surface' : 'border-line-2 bg-surface text-ink-secondary hover:border-line-strong hover:text-ink')}>
      {g.sites.length} website<ChevronDown size={14} aria-hidden="true" className={cn('transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180')} />
    </button>
  )
  return (
    <li className="row-line">
      <ServiceRow s={statusOf(g)} name={info?.name || h.meta} meta={info ? `Paket ${info.plan}` : undefined} thumb={<ServiceThumb kind="hosting" name={h.name} />} toggle={toggle} />
      {open && (
        <div id={panel} className="promo-in mx-5 mb-3 overflow-hidden rounded-lg border border-line bg-surface">
          <ul aria-label={`Website di hosting ${h.name}`} className="divide-y divide-line">
            {g.sites.slice(0, SITE_LIMIT).map((a) => <li key={a.id}><SiteRow app={a} hostingId={h.hostingId!} root={h.name} /></li>)}
          </ul>
          {g.sites.length > SITE_LIMIT && (
            <Link to={`/hosting/${h.hostingId}/aplikasi`} className="flex items-center justify-center gap-1 border-t border-line bg-surface-subtle py-2 text-caption-strong font-bold text-brand-700 hover:underline">Lihat semua {g.sites.length} website<ChevronRight size={12} aria-hidden="true" /></Link>
          )}
        </div>
      )}
    </li>
  )
}

function GroupRows({ g, names }: { g: ServiceGroup; names: Record<string, HostingInfo> }) {
  const h = g.head
  if (h.hostingId) return <HostingRows g={g} info={names[h.hostingId]} />
  return <KindRow s={h} />
}

function HomeAktif({ data }: { data: HomeData }) {
  const [tab, setTab] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const unpaid = data.invoices.filter((i) => i.status === 'belum-dibayar').sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const overdue = unpaid.filter((i) => i.dueDate < TODAY)
  const total = unpaid.reduce((t, i) => t + i.amount, 0)
  const todo = (overdue.length > 0 ? 1 : 0) + data.attention.length
  const sapa = sapaanAktif(new Date(), data.customer.firstName, todo)
  const twoFa = accountProgress(data.customer.setup).steps.find((st) => st.id === '2fa')

  const notices: Notice[] = [
    ...(twoFa && !twoFa.done ? [{
      id: '2fa', tone: 'brand' as const, icon: ShieldCheck, category: 'Keamanan', tag: 'Disarankan', title: 'Aktifkan 2FA untuk mengamankan akunmu', sorot: true,
      body: 'Cukup 1 menit, dan hanya kamu yang bisa masuk ke akunmu.',
      action: { label: 'Aktifkan 2FA', to: twoFa.to, primary: true },
    }] : []),
    ...(overdue.length > 0 ? [{
      id: 'tagihan', tone: 'crit' as const, icon: overdueIcon, category: 'Tagihan', tag: 'Lewat jatuh tempo', title: `${overdue.length} tagihanmu sudah lewat jatuh tempo`,
      body: <>Ada {unpaid.length} tagihan yang belum dibayar, totalnya <b className="text-ink tabular-nums">{formatRupiah(total)}</b>. Yuk bayar sekarang biar layananmu tetap jalan.</>,
      action: { label: 'Bayar sekarang', to: '/akun/tagihan?bayar=semua', primary: true },
    }] : []),
    ...data.attention.map(fromAttention),
  ]

  const groups = groupServices(data.services, data.apps)
  const hostingGroups = groups.filter((g) => g.head.hostingId)
  const counts: Record<string, number> = { all: groups.length, web: hostingGroups.length, domain: data.services.filter((x) => x.kind === 'domain').length, mail: data.services.filter((x) => x.kind === 'mail').length, vps: data.services.filter((x) => x.kind === 'vps').length, ai: data.services.filter(isAi).length }
  const usedBy = (name: string) => groups.find((g) => g.head.hostingId && g.head.name === name)?.head.meta
  const rows: { key: string; node: ReactNode }[] = tab === 'all' ? groups.map((g) => ({ key: g.id, node: <GroupRows key={g.id} g={g} names={data.hostingInfo} /> }))
    : tab === 'web' ? hostingGroups.map((g) => ({ key: g.id, node: <HostingRows key={g.id} g={g} info={data.hostingInfo[g.head.hostingId!]} /> }))
      : sortByUrgency(data.services.filter((x) => (tab === 'ai' ? isAi(x) : x.kind === tab))).map((x) => ({ key: x.id, node: <KindRow key={x.id} s={x} usedBy={usedBy(x.name)} /> }))
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize)
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-display-mobile font-bold tracking-tight md:text-display">{sapa.judul}</h1>

      <NoticeStack notices={notices} />

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Card aria-labelledby="svc-h" className="xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <h2 id="svc-h" className="text-title font-semibold">Layananmu</h2>
            <SegmentedTabs label="Filter layanan" value={tab} onChange={(v) => { setTab(v); setPage(1) }}
              tabs={TABS.filter((t) => t.id === 'all' || counts[t.id] > 0).map((t) => ({ id: t.id, label: t.label, count: counts[t.id] }))} />
          </div>
          <ul aria-label="Daftar layanan">{pageRows.map((r) => r.node)}</ul>
          {rows.length > 5 && <div className="row-line px-5 pb-3"><Pagination id="svc" total={rows.length} page={page} pageSize={pageSize} sizes={[5, 10, 20]} onPage={setPage} onPageSize={(n) => { setPageSize(n); setPage(1) }} /></div>}
        </Card>
        <AnnouncementCard items={data.announcements} />
      </div>

      <SaranSlider items={saranLayanan(data.services)} intro={saranIntro(data.services)} />

      <PromoCarousel cta={overdue.length > 0 ? 'secondary' : 'primary'} />
    </div>
  )
}
