import type { LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from './cn'

type Props = {
  /** Wajib: nama aksesibel sekaligus tooltip. */
  label: string
  icon: LucideIcon
  /** `primary` hanya untuk tombol kirim di chat. */
  variant?: 'ghost' | 'secondary' | 'primary'
  size?: 'sm' | 'md'
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'title' | 'children'>

const looks = {
  ghost: 'bg-transparent text-ink-muted border-transparent hover:bg-hover hover:text-ink',
  secondary: 'bg-surface text-ink border-line-2 shadow-item hover:bg-surface-subtle',
  primary: 'bg-brand-500 text-on-brand border-transparent shadow-raised hover:bg-brand-600',
}

/** Tombol ikon tanpa tulisan. Dipakai hanya untuk aksi yang sudah dikenal orang. */
export function IconButton({ label, icon: Icon, variant = 'ghost', size = 'md', type = 'button', className, ...rest }: Props) {
  return (
    <button type={type} aria-label={label} title={label} data-variant="icon"
      className={cn('grid shrink-0 cursor-pointer place-items-center rounded-sm border transition-colors disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none', size === 'sm' ? 'size-8' : 'size-9', looks[variant], className)} {...rest}>
      <Icon size={size === 'sm' ? 16 : 18} aria-hidden="true" />
    </button>
  )
}
