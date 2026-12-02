import { BookOpen, PanelLeft, Search } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Badge } from '../ui/Badge'
import { cn } from '../ui/cn'
import { Logo, ThemedLogo } from '../ui/Logo'
import { navGroups, useNavCounts } from './nav'
import { ThemeSwitch } from './ThemeSwitch'
import { useTheme } from '../../theme/ThemeProvider'
import { Monitor, Moon, Sun } from 'lucide-react'

export function Sidebar({ collapsed, onToggle, onSearch }: { collapsed: boolean; onToggle: () => void; onSearch: () => void }) {
  const counts = useNavCounts()
  const { mode, setMode } = useTheme()
  const next = mode === 'light' ? 'dark' : mode === 'dark' ? 'auto' : 'light'
  const ThemeIcon = mode === 'light' ? Sun : mode === 'dark' ? Moon : Monitor
  const label = collapsed ? 'sr-only' : ''
  return (
    <aside data-collapsed={collapsed} className={cn('sticky top-0 hidden h-dvh flex-none flex-col gap-0.5 overflow-y-auto p-2.5 transition-[width] motion-reduce:transition-none md:flex', collapsed ? 'w-14 px-2' : 'w-60')}>
      <div className={cn('mb-1.5 flex items-center gap-2', collapsed ? 'flex-col' : 'h-10 justify-between pl-1.5')}>
        <Link to="/" aria-label="Jagoan Hosting, ke Ringkasan" className="flex items-center">
          {collapsed ? <Logo variant="mark" className="size-7 rounded-xs" /> : <ThemedLogo className="h-6 w-auto" />}
        </Link>
        <button type="button" onClick={onToggle} aria-label={collapsed ? 'Buka sidebar' : 'Ringkas sidebar'} aria-expanded={!collapsed}
          className="grid size-8 cursor-pointer place-items-center rounded-xs border-0 bg-transparent text-ink-muted hover:bg-hover hover:text-ink">
          <PanelLeft size={18} aria-hidden="true" />
        </button>
      </div>

      <button type="button" onClick={onSearch} aria-label="Cari layanan, domain, atau menu" title="Cari (⌘K)"
        className={cn('mb-2.5 flex h-8 cursor-pointer items-center gap-2.5 rounded-sm border border-line bg-surface px-2.5 text-left text-ink-muted hover:border-line-2', collapsed && 'w-10 justify-center px-0')}>
        <Search size={16} aria-hidden="true" />
        <span className={label}>Cari</span>
        {!collapsed && <kbd className="ml-auto rounded-xs border border-line bg-surface-subtle px-1.5 font-sans text-caption text-ink-muted">⌘K</kbd>}
      </button>

      <nav aria-label="Menu utama" className="flex flex-1 flex-col gap-0.5">
        {navGroups.map((g, gi) => (
          <div key={gi} className="flex flex-col gap-0.5">
            {g.label && (collapsed ? <div role="separator" className="mx-1.5 my-2.5 h-px bg-line" /> : <div className="px-2.5 pb-1.5 pt-3.5 text-caption-strong font-semibold text-ink-muted">{g.label}</div>)}
            {g.items.map((it) => {
              const Icon = it.icon
              const n = it.count ? counts[it.count] : 0
              const alert = it.count === 'tagihan'
              return (
                <NavLink key={it.id} to={it.to} end={it.end} title={it.label}
                  className={({ isActive }) => cn('flex h-8 items-center gap-2.5 whitespace-nowrap rounded-sm border px-2.5 font-medium',
                    isActive ? 'border-line bg-surface font-semibold text-ink shadow-item [&_svg]:text-brand-500' : 'border-transparent text-ink-secondary hover:bg-hover hover:text-ink [&_svg]:text-ink-muted',
                    collapsed && 'w-10 justify-center px-0')}>
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  <span className={label}>{it.label}</span>
                  {!collapsed && it.badge && <Badge tone={it.badge === 'Baru' ? 'brand' : 'info'} className="ml-auto">{it.badge}</Badge>}
                  {!collapsed && n > 0 && (alert
                    ? <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-pill bg-brand-500 px-1.5 text-caption-strong font-bold tabular-nums text-on-brand">{n}</span>
                    : <span className="ml-auto text-caption tabular-nums text-ink-muted">{n}</span>)}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      <div className={cn('mt-2 flex items-center gap-2 border-t border-line pt-2.5', collapsed ? 'flex-col' : 'justify-between pl-1.5')}>
        {collapsed
          ? <button type="button" onClick={() => setMode(next)} aria-label={`Tema: ${mode}. Klik untuk ganti`} title="Ganti tema" className="grid size-8 cursor-pointer place-items-center rounded-xs border-0 bg-transparent text-ink-muted hover:bg-hover hover:text-ink"><ThemeIcon size={16} aria-hidden="true" /></button>
          : <ThemeSwitch />}
        <Link to="/tiket" aria-label="Panduan dan bantuan" title="Panduan dan bantuan" className="grid size-8 place-items-center rounded-xs text-ink-muted hover:bg-hover hover:text-ink"><BookOpen size={16} aria-hidden="true" /></Link>
      </div>
    </aside>
  )
}
