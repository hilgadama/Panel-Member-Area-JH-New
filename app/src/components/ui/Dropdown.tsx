import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { cn } from './cn'

/** Menu tarik-turun: tertutup oleh klik di luar, Esc, atau memilih item (lewat `close`). */
export function Dropdown({ label, trigger, children, className, panelClassName }: {
  label: string; trigger: ReactNode; children: (close: () => void) => ReactNode; className?: string; panelClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <div ref={ref} className={cn('relative', className)}>
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen((o) => !o)}
        className="flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border-0 bg-transparent px-1.5 text-ink hover:bg-hover">
        {trigger}
      </button>
      {open && (
        <div id={id} role="menu" aria-label={label} className={cn('absolute right-0 top-full z-40 mt-1.5 min-w-64 rounded-md border border-line bg-surface p-1.5 shadow-overlay', panelClassName)}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}
