import { useEffect, useState, type ReactNode } from 'react'
import { BottomNav } from './BottomNav'
import { ChatProvider, ChatWidget } from './ChatWidget'
import { CommandPalette } from './CommandPalette'
import { Sidebar } from './Sidebar'
import { Topbar, type Crumb } from './Topbar'

export function AppShell({ crumbs, subnav, mobileNav, peran, strip, children }: { crumbs: Crumb[]; subnav?: ReactNode; mobileNav?: ReactNode; peran?: string; strip?: ReactNode; children: ReactNode }) {
  const hasSub = Boolean(subnav)
  const [override, setOverride] = useState<boolean | null>(null)
  const [palette, setPalette] = useState(false)
  const [peek, setPeek] = useState(false)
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
    <div data-peran={peran} style={{ '--strip-h': strip ? '3rem' : '0px' } as React.CSSProperties} className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">Lewati ke konten</a>
      {strip && <div className="sticky top-0 z-40">{strip}</div>}
      <div className="flex min-w-0 flex-1">
      {/* Satu kartu gelap melayang: rail menu utama dan, bila ada, menu kedua menempel di sebelahnya tanpa sambungan putih. */}
      <div className="sticky top-(--strip-h) z-30 hidden h-[calc(100dvh-var(--strip-h))] flex-none p-3 pr-0 md:block">
        <div className="flex h-full rounded-xl bg-sidebar text-sidebar-ink">
          {/* Rail yang diringkas membuka sementara (melayang di atas menu kedua) saat kursor di atasnya, lalu menutup lagi saat kursor keluar. */}
          <div className={collapsed ? 'relative w-16 flex-none' : 'contents'} onMouseEnter={() => setPeek(true)} onMouseLeave={() => setPeek(false)}>
            <div className={collapsed && peek ? 'absolute inset-y-0 left-0 z-30 rounded-xl bg-sidebar shadow-overlay' : 'contents'}>
              <Sidebar collapsed={collapsed} peek={peek} onToggle={() => { setPeek(false); setOverride(!collapsed) }} />
            </div>
          </div>
          {subnav && <div className="flex w-58 flex-none flex-col gap-0.5 rounded-r-xl border-l border-sidebar-child bg-sidebar-raised px-2.5 py-3">{subnav}</div>}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar crumbs={crumbs} onSearch={() => setPalette(true)} />
        {mobileNav && <div className="md:hidden">{mobileNav}</div>}
        <main id="konten" className="mx-auto w-full max-w-7xl flex-1 px-4 pb-6 pt-3 md:px-6 md:pb-10">{children}</main>
        <footer className="mx-auto w-full max-w-7xl px-4 pb-28 text-center text-caption text-ink-muted md:px-6 md:pb-6">© {new Date().getFullYear()} Jagoan Hosting. Hak cipta dilindungi undang-undang.</footer>
      </div>
      </div>
      <BottomNav />
      <ChatWidget />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
    </ChatProvider>
  )
}
