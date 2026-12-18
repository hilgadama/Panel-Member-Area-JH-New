import { CheckCheck, ChevronRight, Search, Bell } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { Badge } from '../ui/Badge'
import { Dropdown } from '../ui/Dropdown'
import { Logo } from '../ui/Logo'
import { cn } from '../ui/cn'
import { bolehBuka, useMengelola } from '../../lib/akses'
import { buatNotifikasi } from '../../lib/notifikasi'
import { ProfilMenu } from './ProfilMenu'
import { useGulir } from './useGulir'

export type Crumb = { label: string; href?: string }

export function Topbar({ crumbs, onSearch }: { crumbs: Crumb[]; onSearch: () => void }) {
  const api = useApi()
  const { data: semua } = useAsync(async () => buatNotifikasi(await api.listAttention(), await api.listInvoices(), await api.listTickets()), [api])
  const akses = useMengelola()
  const [read, setRead] = useState<Set<string>>(() => new Set())
  // Saat mengelola akun orang lain, hanya kabar yang halamannya boleh dibuka.
  const notif = semua?.filter((n) => !akses || bolehBuka(n.to, akses.peran))
  const unread = notif?.filter((n) => !read.has(n.id)).length ?? 0
  const markRead = (...ids: string[]) => setRead((x) => new Set([...x, ...ids]))
  const gulir = useGulir()
  return (
    // Saat mengelola akun lain, tab penanda menggantung di tepi atas; beri ruang supaya tidak menimpa jejak dan tombol.
    <header className={cn('flex h-14 flex-none items-center gap-2 px-4 md:px-6', akses && 'mt-6')}>
      <Link to="/" aria-label="Ke Beranda" className="md:hidden"><Logo variant="mark" className="size-7 rounded-xs" /></Link>
      {/* Halaman tingkat satu sudah punya judul sendiri; jejak hanya untuk halaman yang lebih dalam. */}
      {crumbs.length > 1 && <nav aria-label="Posisi halaman" className="flex min-w-0 items-center gap-1.5 font-semibold">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <Fragment key={i}>
              {i > 0 && <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-ink-muted" />}
              {c.href && !last
                ? <Link to={c.href} className="shrink-0 font-medium text-ink-muted hover:text-ink max-md:hidden">{c.label}</Link>
                : <span aria-current={last ? 'page' : undefined} className={last ? 'min-w-0 truncate' : 'shrink-0 font-medium text-ink-muted max-md:hidden'}>{c.label}</span>}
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
              <span className="font-semibold">Notifikasi{unread > 0 && <span className="ml-2 inline-grid h-5 min-w-5 place-items-center rounded-pill bg-brand-500 px-1.5 align-middle text-caption-strong font-bold tabular-nums text-on-brand">{unread}</span>}</span>
              <button type="button" role="menuitem" disabled={unread === 0} onClick={() => markRead(...(notif ?? []).map((n) => n.id))}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-caption-strong font-bold text-brand-700 hover:bg-hover disabled:cursor-default disabled:text-ink-muted disabled:hover:bg-transparent">
                <CheckCheck size={14} aria-hidden="true" />Tandai sudah dibaca
              </button>
            </div>
            <div className="flex max-h-96 flex-col overflow-y-auto">
              {notif?.length === 0 && <p className="px-2.5 py-6 text-center text-ink-muted">Belum ada notifikasi.</p>}
              {notif?.map((n) => {
                const fresh = !read.has(n.id)
                return (
                  <Link key={n.id} role="menuitem" to={n.to} onClick={() => { markRead(n.id); close() }} className="flex shrink-0 items-start gap-3 rounded-sm px-2.5 py-2.5 hover:bg-hover">
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2"><Badge tone={n.tone}>{n.label}</Badge></span>
                      <b className={cn('mt-1 block', fresh ? 'font-semibold text-ink' : 'font-medium text-ink-secondary')}>{n.judul}</b>
                      <span className="mt-0.5 line-clamp-3 text-caption text-ink-muted">{n.isi}</span>
                    </span>
                    <span aria-hidden="true" className={cn('mt-2 size-2 shrink-0 rounded-pill', fresh ? 'bg-brand-500' : 'bg-transparent')} />
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </Dropdown>
      <div inert={gulir} aria-hidden={gulir} className={cn('transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none', gulir && 'pointer-events-none translate-x-3 scale-90 opacity-0')}><ProfilMenu /></div>
    </header>
  )
}
