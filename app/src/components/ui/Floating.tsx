import { forwardRef, useLayoutEffect, useState, type CSSProperties, type HTMLAttributes, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { cn } from './cn'

type Side = 'bottom' | 'right'

/** Posisi panel melayang relatif ke tombol pemicunya, dijaga tetap di dalam layar. Membalik ke atas atau kiri bila tidak muat. */
export function useFloating(open: boolean, trigger: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, side: Side = 'bottom') {
  const [style, setStyle] = useState<CSSProperties>({ top: 0, left: 0, visibility: 'hidden' })
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const t = trigger.current?.getBoundingClientRect()
      const p = panel.current
      if (!t || !p) return
      const w = p.offsetWidth, h = p.offsetHeight, vw = window.innerWidth, vh = window.innerHeight, m = 8
      let top: number, left: number
      if (side === 'right') {
        left = t.right + 8
        top = t.top
        if (left + w > vw - m) left = t.left - w - 8
      } else {
        left = t.right - w
        if (left < m) left = t.left
        top = t.bottom + 6
        if (top + h > vh - m && t.top - 6 - h > m) top = t.top - 6 - h
      }
      setStyle({ top: Math.max(m, Math.min(top, vh - h - m)), left: Math.max(m, Math.min(left, vw - w - m)) })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true) }
  }, [open, side, trigger, panel])
  return style
}

/** Panel menu yang dirender di ujung dokumen sehingga selalu tampil paling depan, tidak tertutup kartu, sidebar, atau elemen lain. */
export const FloatingPanel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function FloatingPanel({ className, style, ...rest }, ref) {
  return createPortal(
    <div ref={ref} style={style} className={cn('fixed z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-overlay', className)} {...rest} />,
    document.body,
  )
})
