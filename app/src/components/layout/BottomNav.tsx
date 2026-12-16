import { Home, Menu, Plus, Receipt, Server } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Dialog } from '../ui/Dialog'
import { useChat } from './ChatWidget'
import { cn } from '../ui/cn'
import { useMengelola } from '../../lib/akses'
import { useNavCounts, useNavGroups } from './nav'
import { ThemeSwitch } from './ThemeSwitch'

const item = 'flex min-h-14 flex-col items-center justify-center gap-0.5 text-caption font-medium text-ink-muted'

export function BottomNav() {
  const counts = useNavCounts()
  const navGroups = useNavGroups()
  const bayar = useMengelola()?.peran !== 'pengelola'
  const chat = useChat()
  const [open, setOpen] = useState(false)
  const cls = ({ isActive }: { isActive: boolean }) => cn(item, isActive && 'font-bold text-ink [&_svg]:text-brand-500')
  return (
    <>
      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <NavLink to="/" end className={cls}><Home size={22} aria-hidden="true" />Beranda</NavLink>
        <NavLink to="/hosting" className={cls}><Server size={22} aria-hidden="true" />Layanan</NavLink>
        {bayar && <>
        <Link to="/pesan" className={cn(item, 'font-bold text-brand-700')}>
          <span className="grid h-6.5 w-9 place-items-center rounded-sm bg-brand-500 text-on-brand shadow-raised"><Plus size={18} strokeWidth={2.4} aria-hidden="true" /></span>Pesan
        </Link>
        <NavLink to="/akun/tagihan" className={cls}>
          <span className="relative"><Receipt size={22} aria-hidden="true" />{counts.tagihan > 0 && <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-pill bg-brand-500 px-1 text-caption-strong font-bold text-on-brand">{counts.tagihan}</span>}</span>Tagihan
        </NavLink>
        </>}
        <button type="button" onClick={() => setOpen(true)} className={cn(item, 'cursor-pointer border-0 bg-transparent')}><Menu size={22} aria-hidden="true" />Menu</button>
      </nav>
      <Dialog open={open} title="Menu" onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-3 pb-2">
          {navGroups.map((g, i) => (
            <div key={i} className="flex flex-col">
              {g.label && <div className="pb-1 pt-2 text-caption-strong font-semibold text-ink-muted">{g.label}</div>}
              {g.items.map((n) => n.children ? (
                <div key={n.id} className="flex flex-col pb-1">
                  <div className="flex min-h-11 items-center gap-3 px-2 font-semibold text-ink"><n.icon size={18} aria-hidden="true" className="text-brand-500" />{n.label}</div>
                  {n.to && !n.hideSelf && <Link to={n.to} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-sm pl-10 pr-2 font-medium text-ink-secondary hover:bg-hover">{n.toLabel ?? n.label}</Link>}
                  {n.children.map((c) => c.to
                    ? <Link key={c.id} to={c.to} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-sm pl-10 pr-2 font-medium text-ink-secondary hover:bg-hover">{c.label}</Link>
                    : <button key={c.id} type="button" onClick={() => { setOpen(false); chat.setOpen(true) }} className="flex min-h-11 cursor-pointer items-center rounded-sm border-0 bg-transparent pl-10 pr-2 text-left font-medium text-ink-secondary hover:bg-hover">{c.label}</button>)}
                </div>
              ) : (
                <Link key={n.id} to={n.to!} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-3 rounded-sm px-2 font-semibold text-ink hover:bg-hover"><n.icon size={18} aria-hidden="true" className="text-brand-500" />{n.label}</Link>
              ))}
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-line pt-3"><span className="font-semibold">Tema</span><ThemeSwitch /></div>
        </div>
      </Dialog>
    </>
  )
}
