import { AppWindow, CalendarDays, ArrowRight, ChevronDown, ChevronRight, Hourglass, RefreshCw, ShoppingCart } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { FloatingPanel, useFloating } from '../components/ui/Floating'
import { Link, useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { HostingSummary, ServiceStatus, SiteItem } from '../api/types'
import { useAsync } from '../api/useAsync'
import { Badge } from '../components/ui/Badge'
import { PageHeader } from '../components/layout/Page'
import { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { TODAY } from '../api/fixtures'
import { formatTanggal, selisihHari, sisaAktif } from '../lib/format'
import { cn } from '../components/ui/cn'
import { loadView, matchSite, saveView, SiteListSkeleton, SiteResults, SiteToolbar, type SiteView } from './siteList'
import { CreateWebsite } from './CreateWebsite'
import { HostingMenu } from './HostingMenu'
export { SITE_STATUS } from './siteList'
import { HostingPlans } from './HostingPlans'
import { STATUS_TONE } from './Ringkasan'
import { BelumDibuat } from './BelumDibuat'

const STATUS_SHORT: Record<ServiceStatus, string> = { aktif: 'Aktif', 'akan-terminated': 'Akan terminated', 'menunggu-pembayaran': 'Belum dibayar', 'menunggu-data': 'Perlu data', berhenti: 'Berhenti', berakhir: 'Berakhir' }

export { HOSTING_PLANS } from '../lib/hostingPlans'


/** Cari, tampilan, dan pilihan yang diingat. */
function useSiteControls() {
  const [query, setQuery] = useState('')
  const [view, setViewState] = useState<SiteView>(loadView)
  const [status, setStatus] = useState('semua')
  const setView = (v: SiteView) => { setViewState(v); saveView(v) }
  return { query, setQuery, view, setView, status, setStatus }
}

/** Toolbar cari dan tampilan, lalu satu akordion per hosting berisi daftar websitenya. Dipakai halaman utama dan halaman jenis. */
function HostingAccordions({ hostings, sites, hideEmpty, emptyTitle }: { hostings: HostingSummary[]; sites: SiteItem[]; hideEmpty?: boolean; emptyTitle?: string }) {
  const [open, setOpen] = useState<string[] | null>(null)
  const { query, setQuery, view, setView, status, setStatus } = useSiteControls()
  const statusOptions = [...new Set(hostings.map((h) => h.status))].map((value) => ({ value, label: STATUS_SHORT[value] }))
  const searching = query.trim() !== ''
  const groups = hostings.map((h) => ({ h, all: sites.filter((s) => s.hostingId === h.id), hits: sites.filter((s) => s.hostingId === h.id && matchSite(s, query)) })).filter((g) => (status === 'semua' || g.h.status === status) && (!searching || g.hits.length > 0) && (!hideEmpty || g.all.length > 0))
  const opened = open ?? groups.slice(0, 1).map((g) => g.h.id)
  const toggle = (id: string) => setOpen(opened.includes(id) ? opened.filter((x) => x !== id) : [...opened, id])
  return (
    <>
      <SiteToolbar query={query} onQuery={setQuery} view={view} onView={setView} status={{ value: status, onChange: setStatus, options: statusOptions }} />
      {groups.length === 0 ? (
        <Card className="px-6 py-10 text-center"><h2 className="text-title font-semibold">{searching || !emptyTitle ? 'Tidak ada website yang cocok' : emptyTitle}</h2><p className="mx-auto mt-1 max-w-sm text-ink-muted">{searching || !emptyTitle ? 'Coba nama lain, atau hapus kata pencarian.' : 'Buat yang pertama dari salah satu hosting kamu.'}</p></Card>
      ) : (
        <div className="flex flex-col gap-3">
          {groups.map(({ h, all, hits }) => {
            const name = h.serviceName ?? 'Web Hosting'
            const isOpen = searching || opened.includes(h.id)
            return (
              <Card key={h.id} className="transition-colors duration-200 has-[>div:first-child:hover]:border-brand-500 motion-reduce:transition-none">
                <div className={cn('flex flex-wrap items-center gap-3 p-4 transition-colors duration-200 hover:bg-brand-500/5 motion-reduce:transition-none', isOpen ? 'rounded-t-xl' : 'rounded-xl')}>
                  <button type="button" aria-expanded={isOpen} aria-controls={`web-${h.id}`} onClick={() => toggle(h.id)} className="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left text-ink">
                    {isOpen ? <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-ink-muted" /> : <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink-muted" />}
                    <span className="min-w-0"><b className="block truncate text-heading font-semibold transition-colors group-hover:text-brand-600">{name}</b><span className="mt-0.5 flex items-center gap-2 text-caption text-ink-muted"><span>Paket {h.plan}</span><span aria-hidden="true" className="h-3 w-px bg-line-2" /><span className="inline-flex items-center gap-1"><AppWindow size={13} aria-hidden="true" />{all.length} website</span></span></span>
                  </button>
                  {h.status !== 'aktif' && !gabung(h) && <Badge tone={STATUS_TONE[h.status]} dot>{h.statusLabel}</Badge>}
                  <ActiveUntil due={h.dueDate} hostingId={h.id} statusLabel={gabung(h) ? h.statusLabel : undefined} />
                  {(h.status === 'aktif' || h.status === 'akan-terminated') && <CreateWebsite hostingId={h.id} group size="sm" ariaLabel={`Buat website di ${name}`} />}
                  <LinkButton to={`/hosting/${h.id}/aplikasi`} variant="secondary" size="sm" aria-label={`Detail Hosting ${name}`} className="group/detail !gap-0">Detail<span aria-hidden="true" className="inline-block max-w-0 overflow-hidden whitespace-nowrap pl-0 opacity-0 transition-all duration-200 group-hover/detail:max-w-20 group-hover/detail:pl-1 group-hover/detail:opacity-100 group-focus-visible/detail:max-w-20 group-focus-visible/detail:pl-1 group-focus-visible/detail:opacity-100 motion-reduce:transition-none">Hosting</span><ArrowRight size={14} aria-hidden="true" className="max-w-0 opacity-0 transition-all duration-200 group-hover/detail:ml-1.5 group-hover/detail:max-w-3.5 group-hover/detail:opacity-100 group-focus-visible/detail:ml-1.5 group-focus-visible/detail:max-w-3.5 group-focus-visible/detail:opacity-100 motion-reduce:transition-none" /></LinkButton>
                  <HostingMenu hosting={h} name={name} />
                </div>
                {h.status === 'akan-terminated' && (
                  <div className="px-4 pb-4">
                    <div role="alert" className="grad-crit flex flex-wrap items-center gap-3 rounded-sm border border-critical-border py-2.5 pl-2.5 pr-2.5">
                      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-pill bg-critical text-on-critical ring-4 ring-critical/15"><Hourglass size={16} strokeWidth={2.2} /></span>
                      <p className="min-w-48 flex-1 font-medium">Hosting ini berhenti {h.dueDate ? `dalam ${selisihHari(h.dueDate, TODAY)} hari` : 'segera'}, perpanjang agar website dan datanya tidak hilang.</p>
                      <LinkButton to="/akun/tagihan" variant="danger" size="sm" aria-label={`Perpanjang ${name}`}><RefreshCw size={14} aria-hidden="true" />Perpanjang</LinkButton>
                    </div>
                  </div>
                )}
                {isOpen && (
                  <div id={`web-${h.id}`} className="border-t border-line p-4">
                    {hits.length === 0 ? <p className="text-ink-muted">Belum ada website di hosting ini.</p> : <SiteResults key={query} id={`web-${h.id}`} rows={hits} view={view} label={`Website di ${name}`} showHosting={false} />}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}

/** Sisa masa aktif hosting, hanya muncul saat tinggal 7 hari atau kurang. Hover atau fokus menampilkan tanggal berlaku; klik membuka Ringkasan hosting yang memuat info masa aktif. */
/** Hosting yang akan terminated dan tinggal 7 hari atau kurang: status dan sisa waktu jadi satu lencana. */
const gabung = (h: { status: string; dueDate: string | null }) => h.status === 'akan-terminated' && !!h.dueDate && selisihHari(h.dueDate, TODAY) <= 7

function ActiveUntil({ due, hostingId, statusLabel }: { due: string | null; hostingId: string; statusLabel?: string }) {
  const [open, setOpen] = useState(false)
  const link = useRef<HTMLAnchorElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const pos = useFloating(open, link, panel)
  const tipId = useId()
  if (!due) return null
  const n = selisihHari(due, TODAY)
  if (n > 7) return null
  return (
    <>
      <Link ref={link} to={`/hosting/${hostingId}`} aria-describedby={open ? tipId : undefined}
        onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        className={statusLabel
          ? 'inline-flex h-5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill bg-critical-subtle px-2 text-caption-strong font-bold tabular-nums text-critical transition-colors hover:opacity-80 max-md:hidden motion-reduce:transition-none'
          : cn('rounded-xs px-1 py-0.5 text-caption tabular-nums underline decoration-dotted underline-offset-4 transition-colors hover:bg-hover max-md:hidden motion-reduce:transition-none', n <= 3 ? 'font-semibold text-critical' : 'font-semibold text-warning')}>
        {statusLabel ? <><i aria-hidden="true" className="size-1.5 rounded-pill bg-current" />{n > 1 ? `Berakhir dalam ${n} hari` : n === 1 ? 'Berakhir besok' : n === 0 ? 'Berakhir hari ini' : statusLabel}</> : sisaAktif(due, TODAY)}
      </Link>
      {open && (
        <FloatingPanel ref={panel} id={tipId} role="tooltip" style={pos} className="pointer-events-none w-64 p-3.5">
          <p className="text-caption text-ink-muted">Hosting berlaku sampai</p>
          <p className="mt-0.5 flex items-center gap-2 font-bold"><CalendarDays size={16} aria-hidden="true" className="text-brand-500" />{formatTanggal(due)}</p>
          <p className="mt-2 text-caption text-ink-muted">Mau perpanjang? Klik untuk lanjut ke Ringkasan hosting.</p>
        </FloatingPanel>
      )}
    </>
  )
}

/** Halaman Beli hosting baru: tiga paket Icon, Superstar, dan Legend beserta perbandingannya. */
export function BeliHostingPage() {
  return <HostingPlans />
}

/** Tombol beli hosting di kepala halaman: putih dengan tulisan dan ikon oranye. */
function BuyHosting() {
  return <LinkButton to="/hosting/beli" variant="secondary" size="sm" className="!text-brand-600"><ShoppingCart size={16} aria-hidden="true" />Beli hosting baru</LinkButton>
}

/** Menu Website dan Aplikasi: hosting yang dibeli, tiap hosting membuka daftar website di dalamnya. */
export function WebsitePage() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync(async () => ({ hostings: await api.listHostings(), sites: await api.listAllApps() }), [api], version)
  if (loading || !data) return <SiteListSkeleton />
  const { hostings, sites } = data
  return (
    <>
      {hostings.length > 0 && <PageHeader title="Website dan Aplikasi" actions={<BuyHosting />} />}
      {hostings.length === 0 ? (
        <>
          <HostingPlans />
        </>
      ) : <HostingAccordions hostings={hostings} sites={sites} />}
    </>
  )
}

const JENIS: Record<string, { title: string; description: string; empty: string; match: (t: SiteItem['tech']) => boolean }> = {
  cms: { title: 'Website Siap Pakai', description: 'Website dari WordPress, toko online, atau CMS lain yang dipasang sekali klik dan langsung siap diisi.', empty: 'Belum ada website siap pakai', match: (t) => t === 'WordPress' || t === 'CMS' },
  aplikasi: { title: 'Aplikasi & Tools', description: 'Aplikasi siap jalan seperti n8n dan Uptime Kuma (Docker) untuk membantu kerja harianmu, tanpa perlu mengatur server.', empty: 'Belum ada aplikasi', match: (t) => t === 'Docker' },
  'source-code': { title: 'Website Custom', description: 'Website buatanmu sendiri, diunggah lewat ZIP atau terhubung ke GitHub, termasuk aplikasi Node.js.', empty: 'Belum ada website custom', match: (t) => t === 'Kode sendiri' || t === 'Node.js' },
}

/** Website satu jenis, tetap dikelompokkan per hosting dalam akordion. */
export function WebsiteJenisPage() {
  const { jenis = '' } = useParams()
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync(async () => ({ hostings: await api.listHostings(), sites: await api.listAllApps() }), [api], version)
  const cfg = JENIS[jenis]
  if (!cfg) return <BelumDibuat notFound />
  if (loading || !data) return <SiteListSkeleton />
  return (
    <>
      <PageHeader title={cfg.title} description={cfg.description} actions={<BuyHosting />} />
      <HostingAccordions key={jenis} hostings={data.hostings} sites={data.sites.filter((x) => cfg.match(x.tech))} hideEmpty emptyTitle={cfg.empty} />
    </>
  )
}
