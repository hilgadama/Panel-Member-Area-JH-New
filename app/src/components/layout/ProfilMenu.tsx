import { BookOpen, ChevronDown, Gift, LogOut, Megaphone, Receipt, ShieldCheck, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApi, useApiContext } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { Dropdown } from '../ui/Dropdown'
import { cn } from '../ui/cn'
import { useNavCounts } from './nav'
import { inisial, useMengelola } from '../../lib/akses'
import { KB_URL } from '../../pages/account'
import { ThemeSwitch } from './ThemeSwitch'

const menuItem = 'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-sm border-0 bg-transparent px-2.5 text-left font-medium text-ink hover:bg-hover'

/** Menu akun di avatar. `samping`: versi di sidebar (hanya lingkaran inisial), dipakai setelah halaman di-scroll. */
export function ProfilMenu({ samping = false }: { samping?: boolean }) {
  const api = useApi()
  const { scenario, setScenario } = useApiContext()
  const { data: customer } = useAsync(() => api.getCustomer(), [api])
  const unpaid = useNavCounts().tagihan
  const akses = useMengelola()
  // Saat mengelola akun orang lain, identitas di avatar ikut akun itu.
  const nama = akses ? akses.pemilik ?? customer?.name : customer?.name
  const initials = inisial(nama ?? 'DR')
  return (
    <Dropdown label={`Menu akun ${customer?.firstName ?? ''}`.trim()} bare={samping} triggerClassName={samping ? 'grid size-9 cursor-pointer place-items-center rounded-pill border-0 bg-transparent p-0 hover:bg-sidebar-hover' : undefined}
      trigger={samping
        ? <span className="grid size-8 place-items-center rounded-pill bg-brand-50 text-caption-strong font-bold text-brand-700">{initials}</span>
        : <><span className="grid size-7 place-items-center rounded-pill bg-brand-50 text-caption-strong font-bold text-brand-700">{initials}</span><ChevronDown size={14} aria-hidden="true" className="text-ink-muted" /></>}>
        {(close) => (
          <div className="flex flex-col gap-0.5">
            <div className="px-2.5 pb-2 pt-1"><b className="block">{nama}</b><span className="text-caption text-ink-muted">{akses ? `Kamu masuk sebagai ${akses.email || customer?.email}` : customer?.email}</span></div>
            {akses?.peran !== 'pengelola' && <Link role="menuitem" to="/akun/tagihan" onClick={close} className={menuItem}><Receipt size={16} aria-hidden="true" className="text-ink-muted" />Tagihan{unpaid > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-pill bg-brand-500 px-1.5 text-caption-strong font-bold tabular-nums text-on-brand">{unpaid}</span>}</Link>}
            {!akses && <Link role="menuitem" to="/akun" onClick={close} className={menuItem}><User size={16} aria-hidden="true" className="text-ink-muted" />Informasi akun</Link>}
            {!akses && <Link role="menuitem" to="/akun/keamanan" onClick={close} className={menuItem}><ShieldCheck size={16} aria-hidden="true" className="text-ink-muted" />Keamanan</Link>}
            <Link role="menuitem" to="/akun/pengumuman" onClick={close} className={menuItem}><Megaphone size={16} aria-hidden="true" className="text-ink-muted" />Pengumuman</Link>
            <div className="mx-1 my-1 h-px bg-line" role="separator" />
            <a role="menuitem" href={KB_URL} target="_blank" rel="noopener noreferrer" onClick={close} className={menuItem}><BookOpen size={16} aria-hidden="true" className="text-ink-muted" />Knowledge base JH</a>
            {!akses && <Link role="menuitem" to="/akun/afiliasi" onClick={close} className={menuItem}><Gift size={16} aria-hidden="true" className="text-ink-muted" />Afiliasi</Link>}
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
  )
}
