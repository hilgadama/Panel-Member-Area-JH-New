import { Bell, ChevronDown, ChevronRight, LogOut, User } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useApi, useApiContext } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { Badge } from '../ui/Badge'
import { Dropdown } from '../ui/Dropdown'
import { Logo } from '../ui/Logo'
import { cn } from '../ui/cn'
import { ThemeSwitch } from './ThemeSwitch'

export type Crumb = { label: string; href?: string }

const menuItem = 'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-sm border-0 bg-transparent px-2.5 text-left font-medium text-ink hover:bg-hover'

export function Topbar({ crumbs }: { crumbs: Crumb[] }) {
  const api = useApi()
  const { scenario, setScenario } = useApiContext()
  const { data: customer } = useAsync(() => api.getCustomer(), [api])
  const { data: news } = useAsync(() => api.listAnnouncements(), [api])
  const initials = (customer?.name ?? 'DR').split(' ').map((p) => p[0]).slice(0, 2).join('')
  return (
    <header className="flex h-13 flex-none items-center gap-2 border-b border-line pl-4 pr-2 md:pl-5">
      <Link to="/" aria-label="Ke Ringkasan" className="md:hidden"><Logo variant="mark" className="size-7 rounded-xs" /></Link>
      <nav aria-label="Posisi halaman" className="flex min-w-0 items-center gap-1.5 font-semibold">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <Fragment key={i}>
              {i > 0 && <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-ink-muted" />}
              {c.href && !last
                ? <Link to={c.href} className="truncate font-medium text-ink-muted hover:text-ink max-md:hidden">{c.label}</Link>
                : <span aria-current={last ? 'page' : undefined} className={cn('truncate', !last && 'font-medium text-ink-muted max-md:hidden')}>{c.label}</span>}
            </Fragment>
          )
        })}
      </nav>
      <div className="flex-1" />
      <Dropdown label="Notifikasi, 2 belum dibaca" panelClassName="w-80 max-w-[calc(100vw-1.5rem)]"
        trigger={<span className="relative grid size-6 place-items-center"><Bell size={18} aria-hidden="true" /><span className="absolute right-0.5 top-0.5 size-2 rounded-pill border-2 border-surface bg-brand-500" /></span>}>
        {(close) => (
          <div className="flex flex-col">
            <div className="px-2.5 pb-1.5 pt-1 text-caption-strong font-semibold text-ink-muted">Kabar terbaru</div>
            {news?.map((n) => (
              <Link key={n.id} role="menuitem" to="/tiket" onClick={close} className="flex items-start gap-2.5 rounded-sm px-2.5 py-2 hover:bg-hover">
                <Badge tone={n.badge === 'Baru' ? 'brand' : 'info'}>{n.badge}</Badge>
                <span className="min-w-0"><b className="block font-semibold">{n.title}</b><span className="text-caption text-ink-muted">{n.date}</span></span>
              </Link>
            )) ?? <div className="px-2.5 py-2 text-ink-muted">Memuat…</div>}
          </div>
        )}
      </Dropdown>
      <Dropdown label={`Menu akun ${customer?.firstName ?? ''}`.trim()} trigger={<><span className="grid size-7 place-items-center rounded-pill bg-brand-50 text-caption-strong font-bold text-brand-700">{initials}</span><ChevronDown size={14} aria-hidden="true" className="text-ink-muted" /></>}>
        {(close) => (
          <div className="flex flex-col gap-0.5">
            <div className="px-2.5 pb-2 pt-1"><b className="block">{customer?.name}</b><span className="text-caption text-ink-muted">{customer?.email}</span></div>
            <Link role="menuitem" to="/profil" onClick={close} className={menuItem}><User size={16} aria-hidden="true" className="text-ink-muted" />Profil & keamanan</Link>
            <div className="mx-1 my-1 h-px bg-line" role="separator" />
            <div className="px-2.5 pb-1 pt-1 text-caption-strong font-semibold text-ink-muted">Contoh data</div>
            {([['baru', 'Belum punya layanan'], ['aktif', 'Sudah punya layanan']] as const).map(([id, label]) => (
              <button key={id} type="button" role="menuitemradio" aria-checked={scenario === id} onClick={() => { setScenario(id); close() }} className={cn(menuItem, scenario === id && 'font-bold')}>
                <span className={cn('grid size-4 place-items-center rounded-pill border', scenario === id ? 'border-brand-500' : 'border-line-strong')}>{scenario === id && <span className="size-2 rounded-pill bg-brand-500" />}</span>{label}
              </button>
            ))}
            <div className="mx-1 my-1 h-px bg-line" role="separator" />
            <div className="flex items-center justify-between px-2.5 py-1"><span className="font-medium">Tema</span><ThemeSwitch /></div>
            <div className="mx-1 my-1 h-px bg-line" role="separator" />
            <Link role="menuitem" to="/masuk" onClick={close} className={menuItem}><LogOut size={16} aria-hidden="true" className="text-ink-muted" />Keluar</Link>
          </div>
        )}
      </Dropdown>
    </header>
  )
}
