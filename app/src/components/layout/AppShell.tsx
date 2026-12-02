import { useEffect, useState, type ReactNode } from 'react'
import { BottomNav } from './BottomNav'
import { ChatProvider, ChatWidget } from './ChatWidget'
import { CommandPalette } from './CommandPalette'
import { Sidebar } from './Sidebar'
import { Topbar, type Crumb } from './Topbar'

export function AppShell({ crumbs, subnav, mobileNav, children }: { crumbs: Crumb[]; subnav?: ReactNode; mobileNav?: ReactNode; children: ReactNode }) {
  const hasSub = Boolean(subnav)
  const [override, setOverride] = useState<boolean | null>(null)
  const [palette, setPalette] = useState(false)
  const collapsed = override ?? hasSub
  useEffect(() => setOverride(null), [hasSub])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  return (
    <ChatProvider>
    <div className="flex min-h-dvh bg-canvas text-ink">
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">Lewati ke konten</a>
      <Sidebar collapsed={collapsed} onToggle={() => setOverride(!collapsed)} onSearch={() => setPalette(true)} />
      {subnav && <div className="hidden w-58 flex-none flex-col gap-0.5 border-l border-line px-2.5 py-3 md:flex">{subnav}</div>}
      <div className="flex min-w-0 flex-1 flex-col bg-surface md:m-2 md:rounded-md md:border md:border-line">
        <Topbar crumbs={crumbs} />
        {mobileNav && <div className="md:hidden">{mobileNav}</div>}
        <main id="konten" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-7">{children}</main>
      </div>
      <BottomNav />
      <ChatWidget />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
    </ChatProvider>
  )
}
