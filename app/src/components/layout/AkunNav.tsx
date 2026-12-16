import { Link, useLocation } from 'react-router-dom'
import { akunPlace } from '../../lib/akunMenu'
import { cn } from '../ui/cn'
import { row } from './HostingNav'
import { useNavCounts } from './nav'

/** Menu kedua di samping sidebar untuk satu halaman utama Akun (layar lebar). */
export function AkunSubNav() {
  const unpaid = useNavCounts().tagihan
  const place = akunPlace(useLocation().pathname)
  const section = place?.section
  if (!section) return null
  return (
    <nav aria-label="Menu akun" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
      <p className="px-2.5 pb-2 pt-2 text-title font-semibold capitalize text-sidebar-ink">{section.label}</p>
      {section.items.map((s) => (
        <Link key={s.to} to={s.to} aria-current={s === place.item ? 'page' : undefined} className={row({ isActive: s === place.item })}>
          <s.icon size={16} aria-hidden="true" />{s.label}
          {s.to === '/akun/tagihan' && unpaid > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-pill bg-brand-500 px-1.5 text-caption-strong font-bold tabular-nums text-on-brand">{unpaid}</span>}
        </Link>
      ))}
    </nav>
  )
}

/** Versi HP: deret tab yang bisa digeser. */
export function AkunTabs() {
  const place = akunPlace(useLocation().pathname)
  const section = place?.section
  if (!section) return null
  const tab = (isActive: boolean) => cn('flex h-9 shrink-0 items-center rounded-pill px-3.5 font-semibold capitalize', isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-muted')
  return (
    <nav aria-label="Menu akun, geser" className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2">
      {section.items.map((s) => <Link key={s.to} to={s.to} aria-current={s === place.item ? 'page' : undefined} className={tab(s === place.item)}>{s.label}</Link>)}
    </nav>
  )
}
