import { AlertTriangle, CalendarClock, ChevronDown, MailWarning, FileText, HardDrive, LogIn, Megaphone, ShieldAlert, ShieldCheck, type LucideIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import type { Announcement, AttentionItem } from '../api/types'
import { Badge, type Tone } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'

export type Notice = {
  id: string; tone: 'warn' | 'crit' | 'info' | 'brand'; icon: LucideIcon; title: string; body: ReactNode
  /** Asal pemberitahuan, tampil kecil di bawah judul. */ category: string
  /** Label singkat di samping panah selama belum dibuka, misalnya "Segera berakhir". */ tag: string
  action: { label: string; to: string; primary?: boolean }
}

const ATTENTION: Record<AttentionItem['kind'], Pick<Notice, 'tone' | 'icon' | 'category' | 'tag'>> = {
  ditahan: { tone: 'crit', icon: MailWarning, category: 'Email', tag: 'Ditahan' },
  login: { tone: 'crit', icon: LogIn, category: 'Keamanan', tag: 'Perlu dicek' },
  ssl: { tone: 'warn', icon: ShieldAlert, category: 'SSL', tag: 'Segera berakhir' },
  kuota: { tone: 'warn', icon: HardDrive, category: 'Hosting', tag: 'Hampir penuh' },
  dokumen: { tone: 'info', icon: FileText, category: 'Domain', tag: 'Perlu dilengkapi' },
  'jatuh-tempo': { tone: 'warn', icon: CalendarClock, category: 'Layanan', tag: 'Segera berakhir' },
}
export const fromAttention = (a: AttentionItem): Notice => ({ id: a.id, ...ATTENTION[a.kind], title: a.title, body: a.detail, action: { label: a.actionLabel, to: a.href } })
export const twoFactorNotice = (to: string): Notice => ({
  id: '2fa', tone: 'brand', icon: ShieldCheck, category: 'Akun', tag: 'Disarankan', title: 'Amankan akun Member Area-mu dengan Verifikasi 2 Langkah',
  body: 'Selain kata sandi, login juga meminta kode dari aplikasi autentikator di HP-mu. Akunmu tetap aman walau kata sandi bocor.',
  action: { label: 'Aktifkan sekarang', to },
})
export const overdueIcon = AlertTriangle

/** Label di samping panah, berupa pil berwarna: merah untuk yang kritis, jingga untuk peringatan. */
const TAG: Record<Notice['tone'], string> = { crit: 'bg-critical-subtle text-critical', warn: 'bg-warning-subtle text-warning', info: 'bg-info-subtle text-info', brand: 'bg-brand-50 text-brand-700' }
/** Warna ikon di kiri judul selama belum dibuka. */
const ICON: Record<Notice['tone'], string> = { crit: 'text-critical', warn: 'text-warning', info: 'text-info', brand: 'text-brand-700' }
/** Rona tipis di sisi kanan baris yang terbuka. */
const GLOW: Record<Notice['tone'], string> = { crit: 'to-critical-subtle', warn: 'to-warning-subtle', info: 'to-info-subtle', brand: 'to-brand-50' }
/** Yang paling penting di atas; sisanya disembunyikan dulu supaya beranda tidak memanjang. */
const VISIBLE = 2

/**
 * Pemberitahuan penting di beranda. Satu saja: banner biasa. Lebih dari satu: daftar baris yang bisa dibuka.
 * Selama belum dibuka, label ikon + teks (mis. "Segera berakhir") ada di kanan, dekat panah, dan judul tebal;
 * setelah dibuka labelnya hilang dan judul meredup, dianggap sudah dibaca.
 */
export function NoticeStack({ notices }: { notices: Notice[] }) {
  const [open, setOpen] = useState<string | null>(null)
  const [seen, setSeen] = useState<Set<string>>(() => new Set())
  const [more, setMore] = useState(false)
  const uid = useId()
  if (notices.length === 0) return null
  if (notices.length === 1) {
    const n = notices[0]
    return (
      <Banner tone={n.tone} icon={<n.icon size={20} strokeWidth={1.8} aria-hidden="true" />} title={n.title}
        actions={<LinkButton to={n.action.to} variant={n.action.primary ? 'primary' : 'secondary'} size="sm">{n.action.label}</LinkButton>}>
        {n.body}
      </Banner>
    )
  }
  const toggle = (id: string) => { setOpen(open === id ? null : id); setSeen((x) => new Set(x).add(id)) }
  return (
    <section aria-labelledby={`${uid}-h`} className="rounded-xl border border-line bg-surface p-4">
      <h2 id={`${uid}-h`} className="flex items-center gap-2 px-1 pb-3 text-title font-semibold">Perlu perhatianmu<span aria-hidden="true" className="grid h-6 min-w-6 place-items-center rounded-pill bg-critical px-1.5 text-caption-strong font-bold text-on-brand">{notices.length - seen.size}</span></h2>
      <ul className="flex flex-col gap-2">
        {(more ? notices : notices.slice(0, VISIBLE)).map((n) => {
          const isOpen = open === n.id
          const fresh = !seen.has(n.id)
          const panel = `${uid}-${n.id}`
          return (
            <li key={n.id} className={cn('rounded-lg border transition-colors duration-200 motion-reduce:transition-none',
              fresh ? 'border-line-2 bg-surface shadow-item' : 'border-transparent bg-surface-subtle hover:border-line-2',
              isOpen && cn('border-line-2 bg-linear-to-r from-surface from-50%', GLOW[n.tone]))}>
              <h3>
                <button type="button" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(n.id)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-left">
                  <n.icon size={20} strokeWidth={2} aria-hidden="true" className={cn('shrink-0', fresh ? ICON[n.tone] : 'text-ink-muted')} />
                  <span data-title className={cn('min-w-0 flex-1', fresh || isOpen ? 'font-semibold text-ink' : 'text-ink-secondary')}>{n.title}</span>
                  {fresh && (
                    <span className={cn('inline-flex h-6 shrink-0 items-center rounded-pill px-2.5 text-caption-strong font-bold max-sm:hidden', TAG[n.tone])}>{n.tag}</span>
                  )}
                  <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-pill bg-surface text-ink shadow-item">
                    <ChevronDown size={14} className={cn('transition-transform duration-200 motion-reduce:transition-none', isOpen && 'rotate-180')} />
                  </span>
                </button>
              </h3>
              {isOpen && (
                <div id={panel} className="promo-in flex flex-col items-start gap-3 px-4 pb-4">
                  <p className="max-w-xl text-ink-secondary">{n.body}</p>
                  <LinkButton to={n.action.to} variant={n.tone === 'crit' ? 'danger' : n.action.primary ? 'primary' : 'secondary'} size="sm">{n.action.label}</LinkButton>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {notices.length > VISIBLE && (
        <button type="button" aria-expanded={more} onClick={() => setMore(!more)}
          className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg py-2 text-caption-strong font-bold text-ink-secondary hover:bg-surface-subtle hover:text-ink">
          {more ? 'Tampilkan lebih sedikit' : `Tampilkan ${notices.length - VISIBLE} pemberitahuan lainnya`}
          <ChevronDown size={14} aria-hidden="true" className={cn(more && 'rotate-180')} />
        </button>
      )}
    </section>
  )
}

export const NEWS_TONE: Record<Announcement['badge'], Tone> = { Harga: 'warn', Pemeliharaan: 'info', Lisensi: 'brand', Baru: 'ok', Info: 'neutral' }

/** Kabar dari Jagoan Hosting: perubahan harga, pemeliharaan, lisensi. Ringkas, paling banyak dua. */
export function AnnouncementCard({ items }: { items: Announcement[] }) {
  const shown = items.slice(0, 2)
  if (shown.length === 0) return null
  return (
    <Card aria-labelledby="news-h" className="p-2">
      <h2 id="news-h" className="flex items-center gap-2 px-3 pb-1 pt-2 font-semibold"><Megaphone size={16} aria-hidden="true" className="text-brand-500" />Pengumuman</h2>
      <ul>
        {shown.map((a) => (
          <li key={a.id} className="flex flex-col gap-1 rounded-sm px-3 py-2.5">
            <span className="flex items-center gap-2"><Badge tone={NEWS_TONE[a.badge]}>{a.badge}</Badge><span className="text-caption text-ink-muted">{a.date}</span></span>
            <b className="font-semibold">{a.title}</b>
            {a.detail && <span className="text-caption text-ink-muted">{a.detail}</span>}
          </li>
        ))}
      </ul>
    </Card>
  )
}
