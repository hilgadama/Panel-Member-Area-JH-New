import { Gamepad2, Globe, Mail, Server } from 'lucide-react'
import { cn } from '../ui/cn'

export type ThumbKind = 'site' | 'hosting' | 'domain' | 'mail' | 'vps' | 'game'
const TINTS = ['bg-tint-peach', 'bg-tint-cream', 'bg-tint-mint', 'bg-tint-sky']
const initials = (t: string) => { const w = t.replace(/^@/, '').split('.')[0].split(/[\s_-]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? '').slice(0, 2)).toUpperCase() }

/**
 * Thumbnail baris layanan. Website memakai tangkapan layar halaman depannya (pratinjau jendela browser selama belum ada); hosting memakai ikon server;
 * domain tanpa website, email, VPS, dan server game punya gambar sendiri supaya jenisnya terbaca sekilas.
 */
export function ServiceThumb({ kind, name, small, src }: { kind: ThumbKind; name: string; small?: boolean; /** Tangkapan layar website, bila sudah ada. */ src?: string }) {
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0)
  const box = cn('relative grid shrink-0 place-items-center overflow-hidden rounded-sm border', small ? 'h-9 w-14' : 'h-12 w-20 max-sm:w-16')
  const label = { site: 'Website', hosting: 'Hosting', domain: 'Domain', mail: 'Email', vps: 'VPS', game: 'Server game' }[kind]
  const common = { role: 'img', 'aria-label': `${label} ${name}` } as const

  if (kind === 'site' && src) return (
    <span {...common} className={cn(box, 'border-line bg-surface-subtle')}>
      <img src={src} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-top" />
    </span>
  )
  if (kind === 'hosting') return (
    <span {...common} className={cn(box, 'border-brand-200 bg-brand-50 text-brand-500')}>
      <Server size={small ? 16 : 20} strokeWidth={1.8} aria-hidden="true" />
    </span>
  )
  if (kind === 'site') return (
    <span {...common} className={cn(box, 'flex flex-col border-line', TINTS[hash % TINTS.length])}>
      <span aria-hidden="true" className="flex h-2.5 w-full shrink-0 items-center gap-0.5 bg-surface/80 px-1">
        <i className="size-1 rounded-pill bg-ink/25" /><i className="size-1 rounded-pill bg-ink/25" /><i className="size-1 rounded-pill bg-ink/25" />
      </span>
      <span aria-hidden="true" className="flex w-full flex-1 items-center gap-1.5 px-1.5">
        <b className={cn('font-bold text-ink-secondary', small ? 'text-caption' : 'text-body')}>{initials(name)}</b>
        {!small && <span className="flex flex-1 flex-col gap-1"><i className="h-1 w-full rounded-pill bg-ink/15" /><i className="h-1 w-2/3 rounded-pill bg-ink/15" /></span>}
      </span>
    </span>
  )
  if (kind === 'domain') {
    const tld = name.slice(name.indexOf('.'))
    return (
      <span {...common} className={cn(box, 'border-dashed border-line-strong bg-surface-subtle text-ink-secondary')}>
        <span aria-hidden="true" className="flex items-center gap-0.5 font-bold"><Globe size={small ? 10 : 12} className="text-ink-muted" /><span className={small ? 'text-caption' : 'text-body'}>{tld.length > 6 ? tld.split('.').pop() : tld}</span></span>
      </span>
    )
  }
  if (kind === 'mail') return (
    <span {...common} className={cn(box, 'border-info-border bg-info-subtle text-info')}><Mail size={small ? 16 : 20} aria-hidden="true" /></span>
  )
  if (kind === 'game') return (
    <span {...common} className={cn(box, 'border-success-border bg-success-subtle text-success')}><Gamepad2 size={small ? 16 : 20} aria-hidden="true" /></span>
  )
  return (
    <span {...common} className={cn(box, 'items-start justify-items-start border-card-dark bg-card-dark p-1.5 font-mono text-on-card-dark')}>
      <span aria-hidden="true" className="text-caption leading-none"><b className="text-online">&gt;</b>_</span>
      <span aria-hidden="true" className="absolute bottom-1.5 left-1.5 right-1.5 flex flex-col gap-0.5"><i className="h-0.5 w-3/4 rounded-pill bg-on-card-dark/30" /><i className="h-0.5 w-1/2 rounded-pill bg-on-card-dark/30" /></span>
    </span>
  )
}

/** Jenis thumbnail untuk satu layanan. */
export function thumbKind(s: { kind: 'web' | 'domain' | 'mail' | 'vps'; meta: string; hostingId?: string }): ThumbKind {
  if (s.kind === 'web') return s.hostingId ? 'hosting' : 'site'
  if (s.kind === 'vps') return /Server Game/.test(s.meta) ? 'game' : 'vps'
  return s.kind
}
