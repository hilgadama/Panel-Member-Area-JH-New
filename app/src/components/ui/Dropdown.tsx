import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { cn } from './cn'
import { FloatingPanel, useFloating } from './Floating'

/** Menu tarik-turun: tertutup oleh klik di luar, Esc, atau memilih item (lewat `close`). */
export function Dropdown({ label, trigger, children, className, panelClassName, triggerClassName, bare }: {
  label: string; trigger: ReactNode; children: (close: () => void) => ReactNode; className?: string; panelClassName?: string; triggerClassName?: string
  /** Pemicu tidak memakai gaya bawaan, mis. supaya tampil seperti tombol (lihat buttonClass). */ bare?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const pos = useFloating(open, btn, panel)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !panel.current?.contains(t)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <div ref={ref} className={cn('relative', className)}>
      <button ref={btn} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen((o) => !o)}
        className={cn(!bare && 'flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border-0 bg-transparent px-1.5 text-ink hover:bg-hover', triggerClassName)}>
        {trigger}
      </button>
      {open && (
        <FloatingPanel ref={panel} id={id} role="menu" aria-label={label} style={pos} className={cn('min-w-64', panelClassName)}>
          {children(() => setOpen(false))}
        </FloatingPanel>
      )}
    </div>
  )
}
