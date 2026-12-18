import { Monitor, Moon, PanelLeft, PanelLeftOpen, Sun } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../theme/ThemeProvider'
import { IconButton } from '../ui/IconButton'
import { Logo } from '../ui/Logo'
import { cn } from '../ui/cn'
import { activeGroupId, useNavGroups } from './nav'
import { SidebarFlyout } from './SidebarFlyout'
import { SidebarGroup, SidebarLink, rowActive, rowBase, rowIdle } from './SidebarGroup'
import { ProfilMenu } from './ProfilMenu'
import { ThemeSwitch } from './ThemeSwitch'
import { useGulir } from './useGulir'

/** `peek`: rail yang diringkas sementara dibuka lebar saat kursor di atasnya. */
export function Sidebar({ collapsed: pinned, peek = false, onToggle }: { collapsed: boolean; peek?: boolean; onToggle: () => void }) {
  const collapsed = pinned && !peek
  const gulir = useGulir()
  const { pathname } = useLocation()
  const navGroups = useNavGroups()
  const { mode, setMode } = useTheme()
  const [openId, setOpenId] = useState<string | undefined>(() => activeGroupId(pathname))
  const navRef = useRef<HTMLElement>(null)
  useEffect(() => { const g = activeGroupId(pathname); if (g) setOpenId(g) }, [pathname])

  const next = mode === 'light' ? 'dark' : mode === 'dark' ? 'auto' : 'light'
  const ThemeIcon = mode === 'light' ? Sun : mode === 'dark' ? Moon : Monitor

  // Panah atas bawah memindahkan fokus antar item menu yang sedang terlihat.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const items = Array.from(navRef.current?.querySelectorAll<HTMLElement>('[data-nav-item]') ?? [])
    const i = items.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    e.preventDefault()
    items[Math.min(Math.max(i + (e.key === 'ArrowDown' ? 1 : -1), 0), items.length - 1)]?.focus()
  }

  return (
    <aside data-collapsed={collapsed} data-peek={(pinned && peek) || undefined} className={cn('hidden h-full flex-none flex-col gap-1 overflow-y-auto overflow-x-hidden p-3 text-sidebar-ink transition-[width] duration-300 ease-out motion-reduce:transition-none md:flex', collapsed ? 'w-16 items-center' : 'w-60')}>
      <div className={cn('mb-2 flex items-center gap-2', collapsed ? 'min-h-10 flex-col justify-center' : 'h-10 justify-between pl-1')}>
        <Link to="/" aria-label="Jagoan Hosting, ke Beranda" className="flex items-center">
          {collapsed ? <Logo variant="mark" className="size-8 rounded-xs" /> : <Logo variant="dark" className="h-6 w-auto" />}
        </Link>
        {/* Saat diringkas tombolnya disembunyikan; muncul saat di-hover (melebar) atau saat difokus lewat keyboard. */}
        <div className={collapsed ? 'sr-only has-[:focus-visible]:not-sr-only' : undefined}>
          <IconButton label={pinned ? 'Buka sidebar' : 'Ringkas sidebar'} icon={pinned ? PanelLeftOpen : PanelLeft} onClick={onToggle} aria-expanded={!pinned}
            className="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink" />
        </div>
      </div>

      <nav ref={navRef} aria-label="Menu utama" onKeyDown={onKey} className={cn('flex flex-1 flex-col gap-0.5', collapsed && 'w-10 items-center')}>
        {navGroups.map((g, gi) => (
          <div key={gi} className={cn('flex flex-col gap-0.5', collapsed && 'items-center')}>
            {g.label && (collapsed ? <div role="separator" className="mx-1.5 my-2.5 h-px bg-sidebar-child" /> : <div className="px-3 pb-1.5 pt-4 text-caption-strong font-semibold text-sidebar-muted">{g.label}</div>)}
            {g.items.map((n) => collapsed
              ? (n.children ? <SidebarFlyout key={n.id} node={n} pathname={pathname} /> : <SidebarLink key={n.id} node={n} pathname={pathname} collapsed />)
              : n.children
              ? <SidebarGroup key={n.id} node={n} open={openId === n.id} onToggle={() => setOpenId(openId === n.id ? undefined : n.id)} pathname={pathname} />
              : <SidebarLink key={n.id} node={n} pathname={pathname} />)}
          </div>
        ))}
      </nav>

      <div className={cn('mt-2 flex items-center gap-2 border-t border-sidebar-child pt-3', collapsed ? 'w-10 flex-col' : 'justify-between pl-1')}>
        {collapsed
          ? <IconButton label={`Tema: ${mode}. Klik untuk ganti ke ${next}`} icon={ThemeIcon} onClick={() => setMode(next)} className="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink" />
          : <ThemeSwitch onDark />}
        {gulir && <span className="rounded-pill motion-safe:animate-[masuk-profil_800ms_ease-out_both,denyut-cincin_900ms_ease-out_650ms_1]"><ProfilMenu samping /></span>}
      </div>
    </aside>
  )
}
export { rowActive, rowBase, rowIdle }
