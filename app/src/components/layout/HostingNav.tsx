import { ChevronsUpDown, Search, Server } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApi } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { formatTanggal } from '../../lib/format'
import { Dropdown } from '../ui/Dropdown'
import { Skeleton } from '../ui/Skeleton'
import { cn } from '../ui/cn'
import { DASHBOARD_DETAIL, HOSTING_SECTIONS, SITE_SECTIONS, leafSections, type Section } from './crumbs'
import { Archive, ArrowLeft, ArrowRightLeft, Globe, ChevronDown, ChevronRight, Box, Database, FileText, FolderOpen, Gauge, Link2, Mail, Clock, Lock, ScrollText, Settings, ShieldCheck, Zap, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = { '': Gauge, aplikasi: Box, database: Database, ftp: Link2, webserver: Server, email: Mail, 'file-manager': FolderOpen, backup: Archive, cache: Zap, keamanan: ShieldCheck, pengaturan: Settings }
const SITE_ICONS: Record<string, LucideIcon> = { '': FileText, 'file-manager': FolderOpen, logs: ScrollText, ssl: Lock, cron: Clock, webserver: Server, domain: Globe, migrasi: ArrowRightLeft }
const to = (id: string, slug: string) => `/hosting/${id}${slug ? `/${slug}` : ''}`

/** Daftar menu yang dipakai kedua sidebar: baris biasa, atau grup berisi submenu yang terbuka otomatis bila halaman di dalamnya aktif. */
function SectionList({ sections, href, counts }: { sections: Section[]; href: (slug: string) => string; counts?: Record<string, number | undefined> }) {
  const path = useLocation().pathname
  const navigate = useNavigate()
  const [open, setOpen] = useState<Record<string, boolean>>({})
  return (
    <>
      {sections.map((s) => {
        const Icon = ICONS[s.slug] ?? SITE_ICONS[s.slug] ?? Box
        const detail = s.slug === '' && Object.keys(DASHBOARD_DETAIL).some((d) => path === `${href('')}/${d}`)
        if (!s.children) return <NavLink key={s.slug} to={href(s.slug)} end className={(st) => row({ isActive: st.isActive || detail })}><Icon size={16} aria-hidden="true" />{s.label}{counts?.[s.slug] !== undefined && <span className="ml-auto text-caption tabular-nums text-sidebar-muted">{counts[s.slug]}</span>}</NavLink>
        const inside = s.children.some((c) => path === href(c.slug) || path.startsWith(`${href(c.slug)}/`))
        const expanded = open[s.slug] ?? inside
        return (
          <div key={s.slug} className="flex flex-col gap-0.5">
            <button type="button" aria-expanded={expanded} onClick={() => { setOpen({ ...open, [s.slug]: !expanded }); if (!expanded && !inside) navigate(href(s.children![0].slug)) }}
              className={cn('flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-sm border border-transparent bg-transparent px-2.5 text-left font-medium capitalize', inside ? 'font-semibold text-sidebar-ink [&>svg:first-child]:text-brand-500' : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink')}>
              <Icon size={16} aria-hidden="true" />{s.label}<ChevronDown size={16} aria-hidden="true" className={cn('ml-auto transition-transform', expanded && 'rotate-180')} />
            </button>
            {expanded && (
              <div role="group" aria-label={s.label} className="ml-[1.375rem] mt-1 flex flex-col gap-0.5 border-l border-sidebar-child pl-2.5">
                {s.children.map((c) => <NavLink key={c.slug} to={href(c.slug)} end className={({ isActive }) => cn('flex h-8 items-center rounded-pill px-3 font-medium capitalize', isActive ? 'bg-sidebar-child font-semibold text-sidebar-ink' : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink')}>{c.label}</NavLink>)}
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}

export const row = ({ isActive }: { isActive: boolean }) => cn('flex h-8 items-center gap-2.5 rounded-sm border px-2.5 font-medium capitalize', isActive ? 'border-transparent bg-sidebar-active font-semibold text-sidebar-ink [&_svg]:text-brand-500' : 'border-transparent text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink [&_svg]:text-sidebar-muted')
const siteTo = (id: string, appId: string, slug: string) => `/hosting/${id}/website/${appId}${slug ? `/${slug}` : ''}`

function DueCard({ hosting }: { hosting?: { dueDate: string | null } }) {
  return (
    <div className="mt-auto shrink-0 rounded-md bg-sidebar-child p-3">
      <p className="text-caption text-sidebar-muted">Jatuh tempo</p>
      {hosting ? <p className="font-bold">{hosting.dueDate ? formatTanggal(hosting.dueDate) : 'Belum aktif'}</p> : <Skeleton className="mt-1 h-4 w-24" />}
      <Link to="/akun/tagihan" className="mt-1 inline-flex items-center gap-1 text-caption-strong font-bold text-brand-500">Perpanjang<ChevronRight size={12} aria-hidden="true" /></Link>
    </div>
  )
}

/** Menu satu website: tautan naik ke hosting, pengalih antarwebsite di hosting yang sama, lalu halaman website. */
function WebsiteSubNav({ id, appId }: { id: string; appId: string }) {
  const api = useApi()
  const navigate = useNavigate()
  const { data: hosting } = useAsync(() => api.getHosting(id), [api, id])
  const { data: sites } = useAsync(() => api.listApps(id), [api, id])
  const site = sites?.find((a) => a.id === appId)
  const part = useLocation().pathname.split('/').slice(5).join('/')
  return (
    <nav aria-label="Menu website" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
      <NavLink to={`/hosting/${id}`} end title={hosting?.serviceName ?? undefined} className="group mb-1 flex items-center gap-2 rounded-sm px-1.5 py-1 text-sidebar-muted hover:text-sidebar-ink"><ArrowLeft size={14} aria-hidden="true" className="shrink-0" /><span className="min-w-0"><small className="block text-caption">Kembali ke hosting</small><b className="block truncate font-semibold text-sidebar-ink">{hosting ? (hosting.serviceName ?? 'Web Hosting') : '…'}</b></span></NavLink>
      <Dropdown label="Ganti website" className="mb-2" triggerClassName="h-auto w-full border border-sidebar-muted/40 bg-sidebar-hover px-1.5 py-1 text-sidebar-ink hover:bg-sidebar-active" panelClassName="w-72 max-w-[calc(100vw-1rem)]"
        trigger={<span className="flex w-full items-center gap-2.5 py-1 text-left"><span className="grid size-7 shrink-0 place-items-center rounded-xs bg-sidebar-active text-brand-500"><Box size={15} aria-hidden="true" /></span><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{site?.domain ?? '…'}</b><small className="text-caption text-sidebar-muted">{site?.app ?? site?.tech ?? ''}</small></span><ChevronsUpDown size={15} aria-hidden="true" className="text-sidebar-muted" /></span>}>
        {(close) => (sites ?? []).map((a) => <button key={a.id} type="button" role="menuitem" onClick={() => { close(); navigate(siteTo(id, a.id, part)) }} className={cn('flex min-h-9 w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.5 text-left hover:bg-hover', a.id === appId && 'font-bold')}>{a.domain}</button>)}
      </Dropdown>
      <SectionList sections={SITE_SECTIONS} href={(slug) => siteTo(id, appId, slug)} />
      <DueCard hosting={hosting} />
    </nav>
  )
}

/** Menu kedua di samping sidebar (layar lebar). */
export function HostingSubNav() {
  const { id = '', appId } = useParams()
  if (appId) return <WebsiteSubNav id={id} appId={appId} />
  return <HostingMenu id={id} />
}

const SWITCH_SEARCH_MIN = 5

/** Isi dropdown "Ganti …": daftar dibatasi tingginya dan bisa digulir; kolom cari baru muncul bila itemnya lebih dari 5. */
export function SwitchList({ list, currentId, onPick, noun }: { list: { id: string; label: string; hint?: string }[]; currentId: string; onPick: (id: string) => void; noun: string }) {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const shown = list.filter((h) => `${h.label} ${h.hint ?? ''}`.toLowerCase().includes(needle))
  return (
    <>
      {list.length > SWITCH_SEARCH_MIN && (
        <div className="mb-1 flex h-9 items-center gap-2 rounded-sm border border-line-2 px-2.5 text-ink-muted focus-within:border-brand-500">
          <Search size={14} aria-hidden="true" /><label htmlFor={`cari-${noun}`} className="sr-only">Cari {noun}</label>
          <input id={`cari-${noun}`} autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Cari ${noun}…`} className="min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted" />
        </div>
      )}
      <div className="flex max-h-60 flex-col overflow-y-auto">
        {shown.map((h) => (
          <button key={h.id} type="button" role="menuitem" onClick={() => onPick(h.id)}
            className={cn('flex min-h-9 w-full shrink-0 cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.5 text-left hover:bg-hover', h.id === currentId && 'font-bold')}>{h.label}</button>
        ))}
        {shown.length === 0 && <p className="px-2.5 py-3 text-caption text-ink-muted">{noun[0].toUpperCase()}{noun.slice(1)} tidak ditemukan.</p>}
      </div>
    </>
  )
}

function HostingMenu({ id }: { id: string }) {
  const api = useApi()
  const navigate = useNavigate()
  const { data: list } = useAsync(() => api.listHostings(), [api])
  const { data: hosting } = useAsync(() => api.getHosting(id), [api, id])
  const { data: sites } = useAsync(() => api.listApps(id), [api, id])
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const items = HOSTING_SECTIONS.filter((s) => s.label.toLowerCase().includes(needle) || s.children?.some((c) => c.label.toLowerCase().includes(needle)))
  const section = useLocation().pathname.split('/').slice(3).join('/')
  return (
    <nav aria-label="Menu hosting" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
      <Dropdown label="Ganti hosting" className="mb-2" triggerClassName="h-auto w-full border border-sidebar-muted/40 bg-sidebar-hover px-1.5 py-1 text-sidebar-ink hover:bg-sidebar-active" panelClassName="w-72 max-w-[calc(100vw-1rem)]"
        trigger={<span className="flex w-full items-center gap-2.5 py-1 text-left">
          <span className="grid size-7 shrink-0 place-items-center rounded-xs bg-sidebar-active text-brand-500"><Server size={15} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{hosting ? (hosting.serviceName ?? 'Web Hosting') : '…'}</b><small className="text-caption text-sidebar-muted">Paket {hosting?.plan ?? ''}</small></span>
          <ChevronsUpDown size={15} aria-hidden="true" className="text-sidebar-muted" />
        </span>}>
        {(close) => <SwitchList noun="hosting" list={(list ?? []).map((h) => ({ id: h.id, label: h.serviceName ?? 'Web Hosting', hint: h.domain }))} currentId={id} onPick={(hid) => { close(); navigate(to(hid, section)) }} />}
      </Dropdown>
      <div className="mb-2 flex h-9 items-center gap-2 rounded-sm border border-transparent bg-surface px-2.5 text-ink-muted shadow-item transition-shadow focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/30 motion-reduce:transition-none">
        <Search size={14} aria-hidden="true" /><label htmlFor="cari-menu" className="sr-only">Cari menu hosting</label>
        <input id="cari-menu" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari menu…" className="min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted" />
      </div>
      <SectionList sections={items} href={(slug) => to(id, slug)} counts={{ aplikasi: sites?.length }} />
      {items.length === 0 && <p className="px-2.5 py-3 text-caption text-sidebar-muted">Menu tidak ditemukan.</p>}
      <DueCard hosting={hosting} />
    </nav>
  )
}

/** Versi HP: deret tab yang bisa digeser, hosting atau website sesuai halaman. */
export function HostingTabs() {
  const { id = '', appId } = useParams()
  const path = useLocation().pathname
  const tab = ({ isActive }: { isActive: boolean }) => cn('flex h-9 shrink-0 items-center rounded-pill px-3.5 font-semibold capitalize', isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-muted')
  if (appId) {
    return (
      <nav aria-label="Menu website, geser" className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2">
        <NavLink to={`/hosting/${id}`} end className="flex h-9 shrink-0 items-center gap-1 rounded-pill px-3 font-semibold text-ink-muted"><ArrowLeft size={14} aria-hidden="true" />Hosting</NavLink>
        {leafSections(SITE_SECTIONS).map((x) => <NavLink key={x.slug} to={siteTo(id, appId, x.slug)} end className={tab}>{x.tab ?? x.label}</NavLink>)}
      </nav>
    )
  }
  return (
    <nav aria-label="Menu hosting, geser" className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2">
      {leafSections(HOSTING_SECTIONS).map((s) => <NavLink key={s.slug} to={to(id, s.slug)} end className={(st) => tab({ isActive: st.isActive || (s.slug === '' && Object.keys(DASHBOARD_DETAIL).some((d) => path === `/hosting/${id}/${d}`)) })}>{s.tab ?? s.label}</NavLink>)}
    </nav>
  )
}
