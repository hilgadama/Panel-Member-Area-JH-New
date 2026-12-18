import { ArrowLeft, ArrowLeftRight, CalendarClock, ChevronRight, ChevronsUpDown, Contact, Forward, Globe, Network, Server, type LucideIcon } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApi, useApiContext } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { domainMenuFor } from '../../lib/domainMenu'
import { formatTanggal } from '../../lib/format'
import { Dropdown } from '../ui/Dropdown'
import { Skeleton } from '../ui/Skeleton'
import { cn } from '../ui/cn'
import { row, SwitchList } from './HostingNav'

const ICONS: Record<string, LucideIcon> = { kontak: Contact, dns: Network, nameserver: Server, forwarding: Forward, transfer: ArrowLeftRight, perpanjang: CalendarClock }
const to = (id: string, slug: string) => `/domain/${id}${slug ? `/${slug}` : ''}`

function useDomainMenu(id: string) {
  const api = useApi()
  const { version } = useApiContext()
  const { data: domain } = useAsync(() => api.getDomain(id), [api, id], version)
  const { data: list } = useAsync(() => api.listDomains(), [api], version)
  return { domain, list, sections: domainMenuFor(domain?.type ?? 'luar') }
}

/** Menu kedua di samping sidebar untuk satu domain (layar lebar). */
export function DomainSubNav() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { domain, list, sections } = useDomainMenu(id)
  const part = useLocation().pathname.split('/').slice(3).join('/')
  return (
    <nav aria-label="Menu domain" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
      <Link to="/domain" className="mb-1 flex h-8 items-center gap-2 rounded-sm px-2.5 font-medium text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink"><ArrowLeft size={16} aria-hidden="true" />Kembali</Link>
      <p className="px-2.5 pb-1 pt-2 text-caption-strong font-bold uppercase tracking-wide text-sidebar-muted">Kelola domain</p>
      <Dropdown label="Ganti domain" className="mb-2" triggerClassName="h-auto w-full border border-sidebar-muted/40 bg-sidebar-hover px-1.5 py-1 text-sidebar-ink hover:bg-sidebar-active" panelClassName="w-72 max-w-[calc(100vw-1rem)]"
        trigger={<span className="flex w-full items-center gap-2.5 py-1 text-left">
          <span className="grid size-7 shrink-0 place-items-center rounded-xs bg-sidebar-active text-brand-500"><Globe size={15} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{domain?.name ?? '…'}</b><small className="text-caption text-sidebar-muted">{domain ? (domain.type === 'dibeli' ? 'Dibeli di Jagoan' : 'Domain eksternal') : ''}</small></span>
          <ChevronsUpDown size={15} aria-hidden="true" className="text-sidebar-muted" />
        </span>}>
        {(close) => <SwitchList noun="domain" list={(list ?? []).map((d) => ({ id: d.id, label: d.name }))} currentId={id}
          onPick={(did) => { close(); const next = (list ?? []).find((d) => d.id === did); navigate(to(did, next && domainMenuFor(next.type).some((s) => s.slug === part) ? part : domainMenuFor(next?.type ?? 'luar')[0].slug)) }} />}
      </Dropdown>
      {sections.map((s) => {
        const Icon = ICONS[s.slug] ?? Globe
        return <NavLink key={s.slug} to={to(id, s.slug)} end className={row}><Icon size={16} aria-hidden="true" />{s.label}</NavLink>
      })}
      {domain?.type === 'dibeli' && (
        <div className="mt-auto shrink-0 rounded-md bg-sidebar-child p-3">
          <p className="text-caption text-sidebar-muted">Berlaku sampai</p>
          {domain.expires ? <p className="font-bold">{formatTanggal(domain.expires)}</p> : <p className="font-bold">Belum aktif</p>}
          <Link to={to(id, 'perpanjang')} className="mt-1 inline-flex items-center gap-1 text-caption-strong font-bold text-brand-500">Perpanjang<ChevronRight size={12} aria-hidden="true" /></Link>
        </div>
      )}
      {!domain && <Skeleton className="mt-auto h-16 rounded-md" />}
    </nav>
  )
}

/** Versi HP: deret tab yang bisa digeser. */
export function DomainTabs() {
  const { id = '' } = useParams()
  const { sections } = useDomainMenu(id)
  const tab = ({ isActive }: { isActive: boolean }) => cn('flex h-9 shrink-0 items-center rounded-pill px-3.5 font-semibold capitalize', isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-muted')
  return (
    <nav aria-label="Menu domain, geser" className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2">
      <Link to="/domain" className="flex h-9 shrink-0 items-center gap-1.5 rounded-pill px-3 font-semibold text-ink-muted"><ArrowLeft size={15} aria-hidden="true" />Kembali</Link>
      <span className="flex h-9 shrink-0 items-center border-l border-line pl-3 pr-1 text-caption-strong font-bold uppercase tracking-wide text-ink-muted">Kelola domain</span>
      {sections.map((s) => <NavLink key={s.slug} to={to(id, s.slug)} end className={tab}>{s.label}</NavLink>)}
    </nav>
  )
}
