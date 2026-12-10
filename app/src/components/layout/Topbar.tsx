import { Activity, BellRing, BookOpen, CheckCheck, ChevronDown, ChevronRight, Gift, LogOut, Receipt, Search, ShieldCheck, User, Bell } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi, useApiContext } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { Badge } from '../ui/Badge'
import { NEWS_TONE } from '../../pages/HomeNotices'
import { Dropdown } from '../ui/Dropdown'
import { Logo } from '../ui/Logo'
import { cn } from '../ui/cn'
import { useNavCounts } from './nav'
import { KB_URL } from '../../pages/account'
import { ThemeSwitch } from './ThemeSwitch'

export type Crumb = { label: string; href?: string }

const menuItem = 'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-sm border-0 bg-transparent px-2.5 text-left font-medium text-ink hover:bg-hover'

export function Topbar({ crumbs, onSearch }: { crumbs: Crumb[]; onSearch: () => void }) {
  const api = useApi()
  const { scenario, setScenario } = useApiContext()
  const { data: customer } = useAsync(() => api.getCustomer(), [api])
  const { data: news } = useAsync(() => api.listAnnouncements(), [api])
  const unpaid = useNavCounts().tagihan
  const [read, setRead] = useState<Set<string>>(() => new Set())
  const unread = news?.filter((n) => !read.has(n.id)).length ?? 0
  const markRead = (...ids: string[]) => setRead((x) => new Set([...x, ...ids]))
  const initials = (customer?.name ?? 'DR').split(' ').map((p) => p[0]).slice(0, 2).join('')
  return (
    <header className="flex h-14 flex-none items-center gap-2 px-4 md:px-6">
      <Link to="/" aria-label="Ke Beranda" className="md:hidden"><Logo variant="mark" className="size-7 rounded-xs" /></Link>
      {/* Halaman tingkat satu sudah punya judul sendiri; jejak hanya untuk halaman yang lebih dalam. */}
      {crumbs.length > 1 && <nav aria-label="Posisi halaman" className="flex min-w-0 items-center gap-1.5 font-semibold">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <Fragment key={i}>
              {i > 0 && <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-ink-muted" />}
              {c.href && !last
                ? <Link to={c.href} className="truncate font-medium text-ink-muted hover:text-ink max-md:hidden">{c.label}</Link>
                : <span aria-current={last ? 'page' : undefined} className={cn('truncate', last ? '' : 'font-medium text-ink-muted max-md:hidden')}>{c.label}</span>}
            </Fragment>
          )
        })}
      </nav>}
      <div className="flex-1" />
      <button type="button" onClick={onSearch} aria-label="Cari layanan, domain, atau menu" title="Cari (⌘K)"
        className="flex h-9 cursor-pointer items-center gap-2 rounded-pill border border-line bg-surface px-3 text-ink-muted hover:text-ink md:min-w-44">
        <Search size={16} aria-hidden="true" /><span className="max-md:sr-only">Cari</span><kbd className="ml-auto hidden rounded-xs bg-surface-subtle px-1.5 font-sans text-caption md:block">⌘K</kbd>
      </button>
      <Dropdown label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi, semua sudah dibaca'} panelClassName="w-96 max-w-[calc(100vw-1.5rem)]"
        trigger={<span className="relative grid size-6 place-items-center"><Bell size={18} aria-hidden="true" />{unread > 0 && <span className="absolute right-0.5 top-0.5 size-2 rounded-pill border-2 border-surface bg-brand-500" />}</span>}>
        {(close) => (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 px-2.5 pb-1.5 pt-1">
              <span className="font-semibold">Kabar terbaru{unread > 0 && <span className="ml-2 inline-grid h-5 min-w-5 place-items-center rounded-pill bg-brand-500 px-1.5 align-middle text-caption-strong font-bold tabular-nums text-on-brand">{unread}</span>}</span>
              <button type="button" role="menuitem" disabled={unread === 0} onClick={() => markRead(...(news ?? []).map((n) => n.id))}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-caption-strong font-bold text-brand-700 hover:bg-hover disabled:cursor-default disabled:text-ink-muted disabled:hover:bg-transparent">
                <CheckCheck size={14} aria-hidden="true" />Tandai sudah dibaca
              </button>
            </div>
            {news?.map((n) => {
              const fresh = !read.has(n.id)
              return (
                <Link key={n.id} role="menuitem" to="/tiket" onClick={() => { markRead(n.id); close() }} className="flex items-start gap-3 rounded-sm px-2.5 py-2.5 hover:bg-hover">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2"><Badge tone={NEWS_TONE[n.badge]}>{n.badge}</Badge><span className="text-caption text-ink-muted">{n.date}</span></span>
                    <b className={cn('mt-1 block', fresh ? 'font-semibold text-ink' : 'font-medium text-ink-secondary')}>{n.title}</b>
                  </span>
                  <span aria-hidden="true" className={cn('mt-2 size-2 shrink-0 rounded-pill', fresh ? 'bg-brand-500' : 'bg-transparent')} />
                </Link>
              )
            }) ?? <div className="px-2.5 py-2 text-ink-muted">Memuat…</div>}
          </div>
        )}
      </Dropdown>
      <Dropdown label={`Menu akun ${customer?.firstName ?? ''}`.trim()} trigger={<><span className="grid size-7 place-items-center rounded-pill bg-brand-50 text-caption-strong font-bold text-brand-700">{initials}</span><ChevronDown size={14} aria-hidden="true" className="text-ink-muted" /></>}>
        {(close) => (
          <div className="flex flex-col gap-0.5">
            <div className="px-2.5 pb-2 pt-1"><b className="block">{customer?.name}</b><span className="text-caption text-ink-muted">{customer?.email}</span></div>
            <Link role="menuitem" to="/akun/tagihan" onClick={close} className={menuItem}><Receipt size={16} aria-hidden="true" className="text-ink-muted" />Tagihan{unpaid > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-pill bg-brand-500 px-1.5 text-caption-strong font-bold tabular-nums text-on-brand">{unpaid}</span>}</Link>
            <Link role="menuitem" to="/akun" onClick={close} className={menuItem}><User size={16} aria-hidden="true" className="text-ink-muted" />Informasi akun</Link>
            <Link role="menuitem" to="/akun/keamanan" onClick={close} className={menuItem}><ShieldCheck size={16} aria-hidden="true" className="text-ink-muted" />Keamanan</Link>
            <Link role="menuitem" to="/akun/aktivitas" onClick={close} className={menuItem}><Activity size={16} aria-hidden="true" className="text-ink-muted" />Aktivitas</Link>
            <Link role="menuitem" to="/akun/notifikasi" onClick={close} className={menuItem}><BellRing size={16} aria-hidden="true" className="text-ink-muted" />Notifikasi</Link>
            <a role="menuitem" href={KB_URL} target="_blank" rel="noopener noreferrer" onClick={close} className={menuItem}><BookOpen size={16} aria-hidden="true" className="text-ink-muted" />Knowledge base JH</a>
            <Link role="menuitem" to="/akun/afiliasi" onClick={close} className={menuItem}><Gift size={16} aria-hidden="true" className="text-ink-muted" />Afiliasi</Link>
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
