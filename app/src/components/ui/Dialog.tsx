import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './IconButton'
import { cn } from './cn'

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

export function Dialog({ open, title, description, onClose, children, footer, wide }: { wide?: boolean; open: boolean; title: string; description?: string; onClose: () => void; children?: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  // onClose sering berupa fungsi baru tiap render; jangan jalankan ulang efek fokus karenanya.
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const root = ref.current
    const first = root?.querySelector<HTMLElement>('input,select,textarea') ?? root?.querySelector<HTMLElement>(FOCUSABLE)
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return }
      if (e.key !== 'Tab' || !root) return
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!items.length) return
      const a = items[0], z = items[items.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [open])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 max-md:items-end max-md:p-0" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className={cn('flex max-h-full w-full flex-col rounded-xl bg-surface shadow-modal max-md:max-w-none max-md:rounded-b-none', wide ? 'max-w-xl' : 'max-w-md')}>
        <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-5">
          <div className="min-w-0"><h2 id={titleId} className="text-heading font-bold">{title}</h2>{description && <p className="mt-1 text-ink-muted">{description}</p>}</div>
          <IconButton label="Tutup" icon={X} onClick={onClose} className="-mr-2" />
        </div>
        {children ? <div className="flex-1 overflow-auto px-6 py-3">{children}</div> : <div className="h-2" />}
        {footer && <div className="flex justify-end gap-2 px-6 pb-5 pt-3 max-md:[&>*]:flex-1">{footer}</div>}
      </div>
    </div>
  )
}
