import { Container, FileCode2, LayoutTemplate, Plus, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { FloatingPanel, useFloating } from '../components/ui/Floating'
import { JENIS_TITLE, type Jenis } from '../lib/siteWizard'

export type Kind = Jenis
const KINDS: Record<Jenis, { hint: string; icon: LucideIcon }> = {
  cms: { hint: 'WordPress, toko online, dan lainnya. Langsung jadi.', icon: LayoutTemplate },
  docker: { hint: 'n8n, Uptime Kuma, dan aplikasi lain (Docker).', icon: Container },
  'source-code': { hint: 'Website buatan sendiri. Upload ZIP atau hubungkan GitHub.', icon: FileCode2 },
}

const ITEMS: { key: string; title: string; hint: string; icon: LucideIcon }[] = [
  { key: 'cms', title: JENIS_TITLE.cms, ...KINDS.cms },
  { key: 'docker', title: JENIS_TITLE.docker, ...KINDS.docker },
  { key: 'source-code', title: JENIS_TITLE['source-code'], ...KINDS['source-code'] },
]

/** Tombol "Buat website". Tanpa `kind`, tombol membuka pilihan jenis; dengan `kind`, langsung ke halaman pemasangan jenis itu. */
export function CreateWebsite({ hostingId, primary = true, group, kind: fixedKind, size, ariaLabel }: { hostingId?: string; primary?: boolean; /** Tombol berulang di tiap hosting: oranye semua, tanpa kilau. */ group?: boolean; kind?: Kind; size?: 'sm' | 'md'; ariaLabel?: string }) {
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const pos = useFloating(menu, box, panel)
  useEffect(() => {
    if (!menu) return
    const onDown = (e: MouseEvent) => { const t = e.target as Node; if (!box.current?.contains(t) && !panel.current?.contains(t)) setMenu(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [menu])
  const go = (k: Kind) => { setMenu(false); navigate(`/buat-website/${k}${hostingId ? `?hosting=${hostingId}` : ''}`) }
  return (
    <div ref={box} className="relative">
      <Button variant={primary || group ? 'primary' : 'secondary'} size={size} data-repeat={group ? 'hosting' : undefined} className={primary && !group ? 'btn-shine' : undefined} aria-label={ariaLabel} aria-haspopup={fixedKind ? undefined : 'menu'} aria-expanded={fixedKind ? undefined : menu} onClick={() => (fixedKind ? go(fixedKind) : setMenu((m) => !m))}>
        <Plus size={16} strokeWidth={2.2} aria-hidden="true" />Buat website
      </Button>
      {menu && (
        <FloatingPanel ref={panel} role="menu" aria-label="Jenis website" style={pos} className="w-80 max-w-[calc(100vw-2rem)]">
          {ITEMS.map(({ key, title, hint, icon: Icon }) => (
            <button key={key} type="button" role="menuitem" onClick={() => go(key as Kind)}
              className="flex w-full cursor-pointer items-start gap-3 rounded-sm border-0 bg-transparent p-2.5 text-left text-ink transition-colors hover:bg-brand-500/10 motion-reduce:transition-none">
              <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-tint-peach text-brand-600"><Icon size={18} aria-hidden="true" /></span>
              <span className="min-w-0"><b className="block font-semibold">{title}</b><span className="text-caption text-ink-muted">{hint}</span></span>
            </button>
          ))}
        </FloatingPanel>
      )}
    </div>
  )
}
