import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemeMode } from '../../theme/ThemeProvider'
import { cn } from '../ui/cn'

const opts: { mode: ThemeMode; label: string; icon: typeof Sun }[] = [
  { mode: 'light', label: 'Terang', icon: Sun },
  { mode: 'dark', label: 'Gelap', icon: Moon },
  { mode: 'auto', label: 'Auto, ikut sistem', icon: Monitor },
]

export function ThemeSwitch({ className, onDark }: { className?: string; onDark?: boolean }) {
  const { mode, setMode } = useTheme()
  return (
    <div role="group" aria-label="Tema tampilan" className={cn('flex gap-0.5 rounded-pill p-0.5', onDark ? 'bg-sidebar-child' : 'bg-hover', className)}>
      {opts.map(({ mode: m, label, icon: Icon }) => (
        <button key={m} type="button" aria-label={label} title={label} aria-pressed={mode === m} onClick={() => setMode(m)}
          className={cn('grid h-7 w-8 cursor-pointer place-items-center rounded-pill border-0', mode === m ? (onDark ? 'bg-sidebar-ink text-sidebar shadow-item' : 'bg-surface text-ink shadow-item') : (onDark ? 'bg-transparent text-sidebar-muted hover:text-sidebar-ink' : 'bg-transparent text-ink-muted hover:text-ink'))}>
          <Icon size={15} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
