import { ArrowRightLeft, Cpu, ExternalLink, Eye, FileCode2, Globe, LayoutGrid, List, MoreHorizontal, Pencil, Search, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import type { SiteItem } from '../api/types'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { LinkButton } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, Select, TextInput } from '../components/ui/Field'
import { useToast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'
import { PAGE_SIZES, Pagination } from '../components/ui/Pagination'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../components/ui/cn'
import { siWordpress } from 'simple-icons'

export const SITE_STATUS = { aktif: { tone: 'ok', label: 'Aktif' }, deploy: { tone: 'info', label: 'Sedang deploy' } } as const

export type SiteView = 'daftar' | 'kolom'
const VIEW_KEY = 'jh-site-view'
const TINTS = ['bg-tint-peach', 'bg-tint-cream', 'bg-tint-mint', 'bg-tint-sky']
const ICON = { WordPress: Globe, CMS: Globe, Docker: Cpu, 'Node.js': Cpu, 'Kode sendiri': FileCode2 } as const

export function loadView(): SiteView {
  try { return localStorage.getItem(VIEW_KEY) === 'kolom' ? 'kolom' : 'daftar' } catch { return 'daftar' }
}
export function saveView(v: SiteView) { try { localStorage.setItem(VIEW_KEY, v) } catch { /* abaikan */ } }

/** Ilustrasi pengganti tangkapan layar: warna tetap per nama, dengan inisial dan ikon jenis. Daftar memakai persegi panjang. */
/** Judul kartu: nama website; website lama tanpa nama memakai domain. */
export const siteTitle = (s: Pick<SiteItem, 'name' | 'domain'>) => s.name.trim() || s.domain

/** Inisial dari nama website: huruf awal dua kata pertama, atau dua huruf pertama bila satu kata. */
const initials = (t: string) => { const w = t.split(/[\s._-]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : t.slice(0, 2)).toUpperCase() }

export function SiteThumb({ site, large }: { site: Pick<SiteItem, 'name' | 'domain' | 'tech' | 'screenshot'>; large?: boolean }) {
  if (site.screenshot) return (
    <span role="img" aria-label={`Thumbnail ${site.domain}`} className={cn('relative block shrink-0 overflow-hidden border border-line bg-surface-subtle transition-transform duration-200 motion-reduce:transition-none', large ? 'aspect-[2/1] w-full rounded-lg group-hover:scale-[1.02]' : 'h-12 w-20 rounded-sm max-sm:w-16')}>
      <img src={site.screenshot} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-top" />
    </span>
  )
  const hash = [...site.domain].reduce((a, c) => a + c.charCodeAt(0), 0)
  const Icon = ICON[site.tech]
  return (
    <span role="img" aria-label={`Thumbnail ${site.domain}`} className={cn('relative grid shrink-0 place-items-center overflow-hidden border border-line font-bold text-ink-secondary transition-transform duration-200 motion-reduce:transition-none', TINTS[hash % TINTS.length], large ? 'aspect-[2/1] w-full rounded-lg text-title group-hover:scale-[1.02]' : 'h-12 w-20 rounded-sm text-body max-sm:w-16')}>
      {initials(siteTitle(site))}
      <Icon size={large ? 18 : 12} aria-hidden="true" className="absolute bottom-1 right-1 text-ink-muted" />
    </span>
  )
}

export const matchSite = (s: SiteItem, q: string) => { const t = q.trim().toLowerCase(); return !t || s.name.toLowerCase().includes(t) || s.domain.toLowerCase().includes(t) }

function ViewToggle({ value, onChange }: { value: SiteView; onChange: (v: SiteView) => void }) {
  const items = [{ id: 'daftar' as const, label: 'Daftar', icon: List }, { id: 'kolom' as const, label: 'Kolom', icon: LayoutGrid }]
  return (
    <div role="group" aria-label="Tampilan" className="flex gap-0.5 rounded-pill bg-hover p-0.5">
      {items.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" aria-pressed={value === id} aria-label={label} title={label} onClick={() => onChange(id)}
          className={cn('grid size-8 cursor-pointer place-items-center rounded-pill transition-all duration-150 motion-reduce:transition-none', value === id ? 'bg-surface text-ink shadow-item' : 'text-ink-muted hover:bg-surface/60 hover:text-ink')}>
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

/** Bilah putih di atas daftar: cari dan ganti tampilan di kiri, aksi utama di kanan. */
const COLUMN_SIZES = [4, 8, 12, 24]
export type StatusFilter = { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }
export function SiteToolbar({ query, onQuery, view, onView, actions, status }: { query: string; onQuery: (q: string) => void; view: SiteView; onView: (v: SiteView) => void; actions?: ReactNode; status?: StatusFilter }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="relative min-w-52 flex-1">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
        <TextInput type="search" aria-label="Cari website" placeholder="Cari nama atau domain website" value={query} onChange={(e) => onQuery(e.target.value)} className="!rounded-pill !border-line-2 !pl-10 transition-shadow hover:!border-line-strong" />
      </div>
      {status && (
        <div className="w-36 max-sm:w-full">
          <Select aria-label="Filter status hosting" value={status.value} onChange={(e) => status.onChange(e.target.value)} className="!rounded-pill !border-line-2 hover:!border-line-strong">
            <option value="semua">Semua</option>
            {status.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </div>
      )}
      <ViewToggle value={view} onChange={onView} />
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/** Rangka saat daftar website dimuat. */
export function SiteListSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" className="flex flex-col gap-3">
      <Skeleton className="h-16 rounded-xl" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3">
          <Skeleton className="h-12 w-20 shrink-0" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-48 max-w-full" /><Skeleton className="h-3 w-32 max-w-full" /></div><Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  )
}

const MENU_ITEM = 'flex w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-ink transition-colors hover:bg-brand-500/10 motion-reduce:transition-none'

/** Menu titik tiga di kartu website: ubah nama, ubah domain, transfer, hapus situs. */
export function SiteMenu({ site }: { site: SiteItem }) {
  const api = useApi()
  const toast = useToast()
  const [dialog, setDialog] = useState<'rename' | 'domain' | 'delete' | null>(null)
  const [draft, setDraft] = useState(site.name)
  const [domain, setDomain] = useState(site.domain)
  const close = () => setDialog(null)
  return (
    <>
      <Dropdown label={`Menu ${site.domain}`} trigger={<MoreHorizontal size={16} aria-hidden="true" />} className="z-10" panelClassName="min-w-52"
        triggerClassName="size-8 justify-center rounded-xs border border-line-2 bg-surface px-0 shadow-item hover:bg-surface-subtle">
        {(done) => (
          <>
            <button type="button" role="menuitem" className={MENU_ITEM} onClick={() => { done(); setDraft(site.name); setDialog('rename') }}><Pencil size={16} aria-hidden="true" className="text-ink-muted" />Ubah nama</button>
            <button type="button" role="menuitem" className={MENU_ITEM} onClick={() => { done(); setDomain(site.domain); setDialog('domain') }}><Globe size={16} aria-hidden="true" className="text-ink-muted" />Ubah domain</button>
            <button type="button" role="menuitem" className={MENU_ITEM} onClick={() => { done(); toast.show(`Transfer ${site.domain}: pilihan hosting tujuan menyusul`) }}><ArrowRightLeft size={16} aria-hidden="true" className="text-ink-muted" />Transfer website</button>
            <button type="button" role="menuitem" className={cn(MENU_ITEM, 'text-critical')} onClick={() => { done(); setDialog('delete') }}><Trash2 size={16} aria-hidden="true" />Hapus situs</button>
          </>
        )}
      </Dropdown>
      <Dialog open={dialog === 'rename'} title="Ubah nama website" description="Nama ini hanya tampil di panel kamu." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="primary" disabled={!draft.trim()} onClick={() => { toast.show(`Nama website diubah menjadi ${draft.trim()}`); close() }}>Simpan</Button></>}>
        <div className="pb-1"><Field id={`nama-${site.id}`} label="Nama website"><TextInput id={`nama-${site.id}`} value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} /></Field></div>
      </Dialog>
      <Dialog open={dialog === 'domain'} title="Ubah domain website" description="Pengunjung akan membuka website ini lewat domain baru. Pastikan domainnya sudah mengarah ke hosting ini." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="primary" disabled={!domain.trim() || domain.trim() === site.domain} onClick={() => { toast.show(`Domain ${site.domain} diubah menjadi ${domain.trim()}`); close() }}>Simpan</Button></>}>
        <div className="pb-1"><Field id={`domain-${site.id}`} label="Domain baru"><TextInput id={`domain-${site.id}`} value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="contoh: namabisnis.com" /></Field></div>
      </Dialog>
      <Dialog open={dialog === 'delete'} title={`Hapus ${site.domain}?`} description="File dan database website ini ikut terhapus dan tidak bisa dikembalikan." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="danger" onClick={async () => { await api.deleteApp(site.hostingId, site.id); toast.show(`${site.domain} dihapus`); close() }}>Hapus situs</Button></>}>
        <span className="sr-only">Konfirmasi penghapusan</span>
      </Dialog>
    </>
  )
}

const ICON_BTN = 'grid size-8 place-items-center rounded-xs border border-line-2 bg-surface text-ink-muted shadow-item transition-colors hover:bg-surface-subtle hover:text-ink motion-reduce:transition-none'
const WP_ICON = <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="shrink-0 fill-current"><path d={siWordpress.path} /></svg>

/** Keterangan kecil di atas tombol ikon, muncul saat hover atau fokus. */
function HoverTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group/tip relative z-10 inline-flex shrink-0">
      {children}
      <span aria-hidden="true" className="pointer-events-none invisible absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-sm bg-ink px-2.5 py-1.5 text-caption font-medium text-surface opacity-0 shadow-overlay transition-all duration-150 group-focus-within/tip:visible group-focus-within/tip:translate-y-0 group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:translate-y-0 group-hover/tip:opacity-100 motion-reduce:transition-none">{label}</span>
    </span>
  )
}

/** Tombol mata: membuka website di tab baru untuk melihat tampilannya seperti pengunjung. */
export function PreviewLink({ domain }: { domain: string }) {
  return (
    <HoverTip label="Pratinjau website">
      <a href={`https://${domain}`} target="_blank" rel="noreferrer" aria-label={`Pratinjau ${domain}`} className={ICON_BTN}><Eye size={16} aria-hidden="true" /></a>
    </HoverTip>
  )
}

/** Tombol ke wp-admin di tab baru. Logo abu-abu sesuai panduan merek. `labeled` menampilkan tulisan dan ikon tab baru; tanpa itu hanya logo dengan keterangan saat hover (untuk tempat sempit). */
export function WpAdminLink({ domain, labeled }: { domain: string; labeled?: boolean }) {
  const href = `https://${domain}/wp-admin`
  if (labeled) {
    return (
      <a href={href} target="_blank" rel="noreferrer" aria-label={`Buka WP Admin ${domain}`}
        className="relative z-10 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xs border border-line-2 bg-surface px-3 text-caption-strong text-ink shadow-item transition-colors hover:bg-surface-subtle motion-reduce:transition-none">
        <span className="text-ink-muted">{WP_ICON}</span>Buka WP Admin<ExternalLink size={13} aria-hidden="true" className="text-ink-muted" />
      </a>
    )
  }
  return (
    <HoverTip label="Buka WP Admin">
      <a href={href} target="_blank" rel="noreferrer" aria-label={`Buka WP Admin ${domain}`} className={ICON_BTN}>{WP_ICON}</a>
    </HoverTip>
  )
}

const stretch = 'after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand-500'

/** Daftar atau kolom website dengan pagination sendiri. Beri `key` agar halaman kembali ke 1 saat cari berubah. */
export function SiteResults({ rows, view, label, showHosting, id }: { rows: SiteItem[]; view: SiteView; label: string; showHosting: boolean; id: string }) {
  const [page, setPage] = useState(1)
  const [sizes, setSizes] = useState({ daftar: 10, kolom: 8 })
  const size = sizes[view]
  const setSize = (n: number) => setSizes((s) => ({ ...s, [view]: n }))
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const current = Math.min(page, pages)
  const shown = rows.slice((current - 1) * size, current * size)
  const sub = (r: SiteItem) => (showHosting ? `${r.app ?? r.tech} · ${r.hostingName}` : (r.app ?? r.tech))
  /** Baris kedua: domain lengkap, lalu jenis yang lebih pudar. */
  const meta = (r: SiteItem) => <span className="block truncate text-caption text-ink-secondary">{r.domain}<span className="text-ink-muted"> · {sub(r)}</span></span>
  const href = (r: SiteItem) => `/hosting/${r.hostingId}/website/${r.id}`
  const manage = (r: SiteItem, full?: boolean) => <LinkButton to={href(r)} variant="secondary" size="sm" full={full} className="relative z-10" aria-label={`Kelola ${r.domain}`}>Kelola</LinkButton>
  return (
    <div className="flex flex-col gap-3">
      {view === 'daftar' ? (
        <ul aria-label={label} data-view="daftar" className="m-0 flex list-none flex-col gap-2.5 p-0">
          {shown.map((r) => (
            <li key={r.id} className="group relative flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-surface p-3 transition-all duration-150 hover:-translate-y-px hover:border-brand-500 hover:shadow-[0_6px_20px_#1f1d1b14] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <SiteThumb site={r} />
              <div className="min-w-0 flex-1 basis-40"><Link to={href(r)} aria-label={`${siteTitle(r)}, ${r.domain}`} className={cn('block truncate font-semibold text-ink', stretch)}>{siteTitle(r)}</Link>{meta(r)}</div>
              {/* WP Admin dan Kelola muncul saat baris di-hover atau difokus; di layar sentuh selalu tampil. */}
              <div className="pointer-events-none flex items-center gap-2 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-has-[[aria-expanded=true]]:pointer-events-auto group-has-[[aria-expanded=true]]:opacity-100 max-md:pointer-events-auto max-md:opacity-100 motion-reduce:transition-none">{r.status === 'aktif' && <PreviewLink domain={r.domain} />}{r.tech === 'WordPress' && <WpAdminLink domain={r.domain} labeled />}{manage(r)}</div>
              <div className="flex items-center gap-2"><Badge tone={SITE_STATUS[r.status].tone} dot>{SITE_STATUS[r.status].label}</Badge><SiteMenu site={r} /></div>
            </li>
          ))}
        </ul>
      ) : (
        <ul aria-label={label} data-view="kolom" className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((r) => (
            <li key={r.id}>
              <Card className="group relative flex h-full flex-col gap-3 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-[0_6px_20px_#1f1d1b14] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <SiteThumb site={r} large />
                <div className="min-w-0"><Link to={href(r)} aria-label={`${siteTitle(r)}, ${r.domain}`} className={cn('block truncate font-semibold text-ink', stretch)}>{siteTitle(r)}</Link><span className="block truncate text-caption text-ink-secondary">{r.domain}</span></div>
                {/* Info (jenis dan status) bertukar jadi tombol Kelola dan menu saat kartu di-hover atau difokus. */}
                <div className="mt-auto grid">
                  <div className="col-start-1 row-start-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0 group-has-[[aria-expanded=true]]:opacity-0 motion-reduce:transition-none">
                    <span className="min-w-0 truncate text-caption text-ink-muted">{sub(r)}</span>
                    <Badge tone={SITE_STATUS[r.status].tone} dot>{SITE_STATUS[r.status].label}</Badge>
                  </div>
                  <div className="pointer-events-none col-start-1 row-start-1 flex items-center gap-2 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-has-[[aria-expanded=true]]:pointer-events-auto group-has-[[aria-expanded=true]]:opacity-100 motion-reduce:transition-none">
                    {r.tech === 'WordPress' && <WpAdminLink domain={r.domain} />}
                    <div className="min-w-0 flex-1">{manage(r, true)}</div>
                    <SiteMenu site={r} />
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Pagination id={id} sizes={view === 'kolom' ? COLUMN_SIZES : PAGE_SIZES} total={rows.length} page={current} pageSize={size} onPage={setPage} onPageSize={(n) => { setSize(n); setPage(1) }} />
    </div>
  )
}
