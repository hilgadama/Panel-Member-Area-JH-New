import { ChevronsUpDown, Search, Server } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { useApi } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { formatTanggal } from '../../lib/format'
import { Dropdown } from '../ui/Dropdown'
import { Skeleton } from '../ui/Skeleton'
import { cn } from '../ui/cn'
import { HOSTING_SECTIONS } from './crumbs'
import { ChevronRight, Box, Database, FolderOpen, Gauge, Link2, Mail, Settings, ShieldCheck, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = { '': Gauge, aplikasi: Box, database: Database, ftp: Link2, email: Mail, 'file-manager': FolderOpen, keamanan: ShieldCheck, pengaturan: Settings }
const to = (id: string, slug: string) => `/hosting/${id}${slug ? `/${slug}` : ''}`

/** Menu kedua di samping sidebar (layar lebar). */
export function HostingSubNav() {
  const { id = '' } = useParams()
  const api = useApi()
  const navigate = useNavigate()
  const { data: list } = useAsync(() => api.listHostings(), [api])
  const { data: hosting } = useAsync(() => api.getHosting(id), [api, id])
  const [q, setQ] = useState('')
  const items = HOSTING_SECTIONS.filter((s) => s.label.toLowerCase().includes(q.trim().toLowerCase()))
  const section = location.pathname.split('/')[3] ?? ''
  return (
    <nav aria-label="Menu hosting" className="flex flex-1 flex-col gap-0.5">
      <Dropdown label="Ganti hosting" className="mb-2" panelClassName="left-0 right-auto w-full"
        trigger={<span className="flex w-full items-center gap-2.5 py-1 text-left">
          <span className="grid size-7 shrink-0 place-items-center rounded-xs bg-brand-50 text-brand-500"><Server size={15} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{hosting?.domain ?? '…'}</b><small className="text-caption text-ink-muted">Web Hosting · {hosting?.plan ?? ''}</small></span>
          <ChevronsUpDown size={15} aria-hidden="true" className="text-ink-muted" />
        </span>}>
        {(close) => (list ?? []).map((h) => (
          <button key={h.id} type="button" role="menuitem" onClick={() => { close(); navigate(to(h.id, section)) }}
            className={cn('flex min-h-9 w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.5 text-left hover:bg-hover', h.id === id && 'font-bold')}>{h.domain}</button>
        ))}
      </Dropdown>
      <div className="mb-2 flex h-8 items-center gap-2 rounded-sm border border-line px-2.5 text-ink-muted focus-within:border-brand-500">
        <Search size={14} aria-hidden="true" /><label htmlFor="cari-menu" className="sr-only">Cari menu hosting</label>
        <input id="cari-menu" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari menu…" className="min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted" />
      </div>
      {items.map((s) => {
        const Icon = ICONS[s.slug]
        return (
          <NavLink key={s.slug} to={to(id, s.slug)} end className={({ isActive }) => cn('flex h-8 items-center gap-2.5 rounded-sm border px-2.5 font-medium', isActive ? 'border-line bg-surface font-semibold text-ink shadow-item [&_svg]:text-brand-500' : 'border-transparent text-ink-secondary hover:bg-hover hover:text-ink [&_svg]:text-ink-muted')}>
            <Icon size={16} aria-hidden="true" />{s.label}
          </NavLink>
        )
      })}
      {items.length === 0 && <p className="px-2.5 py-3 text-caption text-ink-muted">Menu tidak ditemukan.</p>}
      <div className="mt-auto rounded-md border border-line bg-surface-subtle p-3">
        <p className="text-caption text-ink-muted">Jatuh tempo</p>
        {hosting ? <p className="font-bold">{hosting.dueDate ? formatTanggal(hosting.dueDate) : 'Belum aktif'}</p> : <Skeleton className="mt-1 h-4 w-24" />}
        <Link to="/tagihan" className="mt-1 inline-flex items-center gap-1 text-caption-strong font-bold text-brand-700">Perpanjang<ChevronRight size={12} aria-hidden="true" /></Link>
      </div>
    </nav>
  )
}

/** Versi HP: deret tab yang bisa digeser. */
export function HostingTabs() {
  const { id = '' } = useParams()
  return (
    <nav aria-label="Menu hosting, geser" className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2">
      {HOSTING_SECTIONS.map((s) => (
        <NavLink key={s.slug} to={to(id, s.slug)} end className={({ isActive }) => cn('flex h-9 shrink-0 items-center rounded-pill px-3.5 font-semibold', isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-muted')}>{s.label}</NavLink>
      ))}
    </nav>
  )
}
