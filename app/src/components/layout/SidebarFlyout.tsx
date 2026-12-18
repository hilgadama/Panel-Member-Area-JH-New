import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../ui/cn'
import { FloatingPanel, useFloating } from '../ui/Floating'
import { useChat } from './ChatWidget'
import { isChildActive, isNodeActive, type NavNode } from './nav'
import { rowActive, rowIdle } from './SidebarGroup'

/** Ikon grup di rail ringkas; membuka daftar anak menu di sisi kanan. */
export function SidebarFlyout({ node, pathname }: { node: NavNode; pathname: string }) {
  const Icon = node.icon
  const chat = useChat()
  const id = useId()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const pos = useFloating(open, trigger, panel, 'right')
  const hasActive = isNodeActive(node, pathname) || (node.children?.some((c) => isChildActive(c, pathname)) ?? false)

  const close = (returnFocus: boolean) => { setOpen(false); if (returnFocus) trigger.current?.focus() }

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') close(true) }
    const onDown = (e: MouseEvent) => { if (!panel.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) close(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown) }
  }, [open])

  const onPanelKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const items = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    const i = items.indexOf(document.activeElement as HTMLElement)
    e.preventDefault()
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
  }

  return (
    <div className="relative">
      <button ref={trigger} type="button" data-nav-item data-tab={hasActive || undefined} aria-label={node.label} title={node.label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen((o) => !o)}
        className={cn('grid h-9 w-10 cursor-pointer place-items-center rounded-sm border-0 transition-colors motion-reduce:transition-none', hasActive || open ? rowActive : rowIdle)}>
        <Icon size={22} aria-hidden="true" />
      </button>
      {open && (
        <FloatingPanel ref={panel} id={id} role="menu" aria-label={node.label} onKeyDown={onPanelKey} style={pos}
          className="flex min-w-52 flex-col gap-0.5">
          <div className="px-2.5 pb-1 pt-1 text-caption-strong font-semibold text-ink-muted">{node.label}</div>
          {node.to && !node.hideSelf && <Link role="menuitem" to={node.to} onClick={() => close(false)} className={cn('flex h-9 w-full cursor-pointer items-center rounded-sm border-0 px-2.5 text-left font-medium hover:bg-hover', isNodeActive(node, pathname) && !node.children?.some((c) => isChildActive(c, pathname)) ? 'bg-brand-50 font-semibold text-brand-700' : 'bg-transparent text-ink')}>{node.toLabel ?? node.label}</Link>}
          {node.children?.map((c) => {
            const cls = cn('flex h-9 w-full cursor-pointer items-center rounded-sm border-0 px-2.5 text-left font-medium hover:bg-hover', isChildActive(c, pathname) ? 'bg-brand-50 font-semibold text-brand-700' : 'bg-transparent text-ink')
            return c.to
              ? <Link key={c.id} role="menuitem" to={c.to} onClick={() => close(false)} className={cls}>{c.label}</Link>
              : <button key={c.id} type="button" role="menuitem" onClick={() => { close(false); chat.setOpen(true) }} className={cls}>{c.label}</button>
          })}
        </FloatingPanel>
      )}
    </div>
  )
}
