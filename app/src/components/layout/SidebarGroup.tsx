import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '../ui/cn'
import { useChat } from './ChatWidget'
import { isChildActive, isNodeActive, type NavChild, type NavNode } from './nav'

export const rowBase = 'flex h-9 w-full cursor-pointer items-center gap-3 whitespace-nowrap rounded-sm border-0 px-3 text-left font-medium transition-colors motion-reduce:transition-none'
export const rowIdle = 'bg-transparent text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink [&_svg]:text-sidebar-muted hover:[&_svg]:text-sidebar-ink'
export const rowActive = 'bg-sidebar-active font-semibold text-sidebar-ink [&_svg:first-child]:text-brand-500'

/** Tautan menu tanpa anak (Beranda, VPS, Email, Addon, Integrasi). */
export function SidebarLink({ node, collapsed, pathname }: { node: NavNode; collapsed?: boolean; pathname: string }) {
  const Icon = node.icon
  const active = isNodeActive(node, pathname)
  return (
    <Link to={node.to!} title={node.label} data-nav-item data-tab={active || undefined} aria-current={active ? 'page' : undefined} className={cn(rowBase, active ? rowActive : rowIdle, collapsed && 'w-10 justify-center px-0')}>
      <Icon size={22} aria-hidden="true" className="shrink-0" />
      <span className={collapsed ? 'sr-only' : ''}>{node.label}</span>
      {!collapsed && node.badge && <span className="ml-auto rounded-pill bg-sidebar-hover px-2 text-caption-strong font-bold text-sidebar-ink">{node.badge}</span>}
    </Link>
  )
}

function Child({ child, pathname }: { child: NavChild; pathname: string }) {
  const chat = useChat()
  const active = isChildActive(child, pathname)
  const cls = cn('flex h-8 w-full cursor-pointer items-center rounded-pill border-0 px-3 text-left font-medium transition-colors motion-reduce:transition-none',
    active ? 'bg-sidebar-child font-semibold text-sidebar-ink' : 'bg-transparent text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink')
  if (child.action === 'chat') return <button type="button" data-nav-item onClick={() => chat.setOpen(true)} className={cls}>{child.label}</button>
  return <Link to={child.to!} data-nav-item aria-current={active ? 'page' : undefined} className={cls}>{child.label}</Link>
}

/** Induk menu yang membuka anak menu ke bawah (akordeon). */
export function SidebarGroup({ node, open, onToggle, pathname }: { node: NavNode; open: boolean; onToggle: () => void; pathname: string }) {
  const Icon = node.icon
  const panel = useId()
  const navigate = useNavigate()
  const hasActive = isNodeActive(node, pathname) || (node.children?.some((c) => isChildActive(c, pathname)) ?? false)
  // Induk yang punya halaman sendiri: klik membuka halamannya dan dropdown; klik lagi di halaman itu menutup dropdown.
  const click = () => {
    if (node.to && pathname !== node.to) { navigate(node.to); if (!open) onToggle() } else onToggle()
  }
  return (
    <div className="flex flex-col">
      <button type="button" data-nav-item data-tab={hasActive || undefined} aria-expanded={open} aria-controls={panel} onClick={click} className={cn(rowBase, hasActive ? rowActive : rowIdle)}>
        <Icon size={22} aria-hidden="true" className="shrink-0" />
        <span>{node.label}</span>
        <ChevronDown size={16} aria-hidden="true" className={cn('shrink-0 transition-transform motion-reduce:transition-none', open ? 'rotate-180' : '', 'ml-auto')} />
      </button>
      {open && (
        <div id={panel} role="group" aria-label={node.label} className="ml-[1.375rem] mt-1 flex flex-col gap-0.5 border-l border-sidebar-child pl-2.5">
          {node.children?.map((c) => <Child key={c.id} child={c} pathname={pathname} />)}
        </div>
      )}
    </div>
  )
}
