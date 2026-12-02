import { Home, Menu, Plus, Receipt, Server } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Dialog } from '../ui/Dialog'
import { cn } from '../ui/cn'
import { navGroups, useNavCounts } from './nav'
import { ThemeSwitch } from './ThemeSwitch'

const item = 'flex min-h-14 flex-col items-center justify-center gap-0.5 text-caption font-medium text-ink-muted'

export function BottomNav() {
  const counts = useNavCounts()
  const [open, setOpen] = useState(false)
  const cls = ({ isActive }: { isActive: boolean }) => cn(item, isActive && 'font-bold text-ink [&_svg]:text-brand-500')
  return (
    <>
      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <NavLink to="/" end className={cls}><Home size={22} aria-hidden="true" />Ringkasan</NavLink>
        <NavLink to="/hosting" className={cls}><Server size={22} aria-hidden="true" />Layanan</NavLink>
        <Link to="/pesan" className={cn(item, 'font-bold text-brand-700')}>
          <span className="grid h-6.5 w-9 place-items-center rounded-sm bg-brand-500 text-on-brand shadow-raised"><Plus size={18} strokeWidth={2.4} aria-hidden="true" /></span>Pesan
        </Link>
        <NavLink to="/tagihan" className={cls}>
          <span className="relative"><Receipt size={22} aria-hidden="true" />{counts.tagihan > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-pill bg-brand-500 px-1 text-caption-strong font-bold text-on-brand">{counts.tagihan}</span>}</span>Tagihan
        </NavLink>
        <button type="button" onClick={() => setOpen(true)} className={cn(item, 'cursor-pointer border-0 bg-transparent')}><Menu size={22} aria-hidden="true" />Menu</button>
      </nav>
      <Dialog open={open} title="Menu" onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-3 pb-2">
          {navGroups.map((g, i) => (
            <div key={i} className="flex flex-col">
              {g.label && <div className="pb-1 pt-2 text-caption-strong font-semibold text-ink-muted">{g.label}</div>}
              {g.items.map((it) => (
                <Link key={it.id} to={it.to} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-3 rounded-sm px-2 font-medium text-ink hover:bg-hover">
                  <it.icon size={18} aria-hidden="true" className="text-ink-muted" />{it.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-line pt-3"><span className="font-semibold">Tema</span><ThemeSwitch /></div>
        </div>
      </Dialog>
    </>
  )
}
