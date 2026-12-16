import { ShieldCheck, X } from 'lucide-react'
import { LinkButton } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { TitikKedip } from '../components/ui/TitikKedip'

export const KUNCI_2FA = 'jh-2fa-ditutup'

/** Ajakan mengaktifkan 2FA: kartu oranye di paling atas "Ada yang perlu kamu cek". Titik merah berkedip menandai penting; bisa ditutup untuk sesi ini. */
export function BannerDuaFaktor({ to, onTutup }: { to: string; onTutup: () => void }) {
  return (
    <li className="grad-brand flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-brand-200 py-4 pl-4 pr-3 shadow-item">
      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-pill bg-surface text-brand-500 shadow-item"><ShieldCheck size={24} /></span>
      <div className="min-w-60 flex-1">
        <p className="text-title font-bold">Amankan Akunmu Sekarang</p>
        <p className="text-ink-secondary">Cukup 1 menit, dan hanya kamu yang bisa masuk ke akunmu.</p>
      </div>
      <div className="flex items-center gap-2 max-md:w-full max-md:[&>*]:flex-1">
        <span className="relative flex max-md:flex-1">
          <LinkButton to={to} variant="secondary" size="sm" className="w-full">Aktifkan 2FA</LinkButton>
          <TitikKedip />
        </span>
        <IconButton label="Tutup pemberitahuan" icon={X} size="sm" onClick={onTutup} />
      </div>
    </li>
  )
}
