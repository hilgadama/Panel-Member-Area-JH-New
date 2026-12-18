import { Cpu, Globe, HardDrive, Home, Mail, Plug, Puzzle, Server, Sparkles, type LucideIcon } from 'lucide-react'
import { useApi, useApiContext } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { useMengelola } from '../../lib/akses'
import { hostingIdFrom } from './crumbs'

export type CountKey = 'hosting' | 'domain' | 'email' | 'tiket' | 'tagihan'
export type NavChild = { id: string; label: string; to?: string; action?: 'chat'; end?: boolean; match?: (pathname: string) => boolean }
/** `to` pada induk yang punya anak: mengklik induk membuka halaman utamanya sekaligus membuka dropdown. `toLabel` menamai halaman itu di flyout dan menu HP. */
export type NavNode = { id: string; label: string; icon: LucideIcon; to?: string; toLabel?: string; /** Induk tetap membuka halaman utamanya saat diklik, tetapi tidak diulang sebagai item di flyout dan menu HP. */ hideSelf?: boolean; end?: boolean; match?: (pathname: string) => boolean; children?: NavChild[]; badge?: 'Baru' }
export type NavGroup = { label?: string; items: NavNode[] }

/** Pohon menu: satu-satunya sumber untuk sidebar, flyout rail, bottom nav, pencarian, dan crumbs. */
export const navGroups: NavGroup[] = [
  {
    items: [
      { id: 'beranda', label: 'Beranda', to: '/', icon: Home, end: true },
      {
        id: 'hosting', label: 'Website dan Aplikasi', icon: Server, to: '/hosting', toLabel: 'Hosting saya', hideSelf: true,
        match: (p) => p === '/hosting' || (p.startsWith('/hosting/') && !/^\/hosting\/(migrasi|daftar)(\/|$)/.test(p) && !hostingIdFrom(p)),
        children: [
          { id: 'website-cms', label: 'Website Siap Pakai', to: '/website/cms' },
          { id: 'website-aplikasi', label: 'Aplikasi & Tools', to: '/website/aplikasi' },
          { id: 'website-source', label: 'Website Custom', to: '/website/source-code' },
          { id: 'hosting-migrasi', label: 'Migrasi', to: '/hosting/migrasi' },
        ],
      },
      // Halaman kelola satu hosting (beserta website di dalamnya) termasuk menu ini.
      { id: 'hosting-aktif', label: 'Hosting', to: '/hosting/daftar', icon: HardDrive, match: (p) => p === '/hosting/daftar' || !!hostingIdFrom(p) },
      {
        id: 'domain', label: 'Domain', icon: Globe, to: '/domain', toLabel: 'Domain saya',
        match: (p) => p === '/domain' || (p.startsWith('/domain/') && !/^\/domain\/(daftar|transfer)(\/|$)/.test(p)),
        children: [
          { id: 'domain-daftar', label: 'Cari domain', to: '/domain/daftar' },
          { id: 'domain-transfer', label: 'Transfer', to: '/domain/transfer' },
        ],
      },
      { id: 'ai-builder', label: 'AI Builder', to: '/ai-builder', icon: Sparkles },
      { id: 'vps', label: 'VPS', icon: Cpu, to: '/vps', match: (p) => p === '/vps' || p.startsWith('/vps/') },
      { id: 'email', label: 'Email', icon: Mail, to: '/email', match: (p) => p === '/email' || p.startsWith('/email/') },
      { id: 'addon', label: 'Addon', to: '/addon', icon: Puzzle },
      { id: 'integrasi', label: 'Integrasi', to: '/integrasi', icon: Plug },
    ],
  },
]

/** Menu utama untuk yang sedang masuk. Saat mengelola akun orang lain, hanya layanan yang dibagikan yang tampil. */
export function useNavGroups(): NavGroup[] {
  const akses = useMengelola()
  const api = useApi()
  const { data: services } = useAsync(() => api.listServices(), [api])
  if (!akses) return navGroups
  const boleh = new Set((services ?? []).filter((s) => akses.layanan === 'semua' || akses.layanan.includes(s.id)).map((s) => s.kind as string))
  const admin = akses.peran === 'admin'
  const jenis: Record<string, string> = { hosting: 'web', 'hosting-aktif': 'web', domain: 'domain', vps: 'vps', email: 'mail' }
  return navGroups.map((g) => ({ ...g, items: g.items.flatMap((n): NavNode[] => {
    if (n.id === 'beranda') return [n]
    if (n.id === 'ai-builder' || n.id === 'addon') return admin && akses.layanan === 'semua' ? [n] : []
    if (!boleh.has(jenis[n.id] ?? '')) return []
    return [admin || !n.children ? n : { ...n, children: undefined, hideSelf: false }]
  }) }))
}

export function isChildActive(child: NavChild, pathname: string): boolean {
  if (!child.to) return false
  if (child.match) return child.match(pathname)
  if (child.end) return pathname === child.to
  return pathname === child.to || pathname.startsWith(child.to + '/')
}

export function isNodeActive(node: NavNode, pathname: string): boolean {
  if (!node.to) return false
  if (node.match) return node.match(pathname)
  return node.end ? pathname === node.to : pathname === node.to || pathname.startsWith(node.to + '/')
}

/** Induk beranak yang harus terbuka untuk halaman ini (halaman induknya sendiri atau salah satu anak). */
export function activeGroupId(pathname: string): string | undefined {
  return navGroups.flatMap((g) => g.items).find((n) => n.children && (isNodeActive(n, pathname) || n.children.some((c) => isChildActive(c, pathname))))?.id
}

/** Semua tujuan yang punya rute, untuk pencarian ⌘K. */
export const allNavTargets: { id: string; label: string; to: string; hint: string }[] = navGroups.flatMap((g) => g.items).flatMap((n) => [
  ...(n.to ? [{ id: n.id, label: n.toLabel ?? n.label, to: n.to, hint: n.toLabel ? n.label : 'Menu' }] : []),
  ...(n.children ?? []).flatMap((c) => (c.to ? [{ id: c.id, label: c.label, to: c.to, hint: n.label }] : [])),
])

export function useNavCounts(): Record<CountKey, number> {
  const api = useApi()
  const { version } = useApiContext()
  const { data } = useAsync(async () => {
    const [services, invoices, tickets] = await Promise.all([api.listServices(), api.listInvoices(), api.listTickets()])
    return {
      hosting: services.filter((s) => s.kind === 'web').length,
      domain: services.filter((s) => s.kind === 'domain').length,
      email: services.filter((s) => s.kind === 'mail').length,
      tiket: tickets.filter((t) => t.awaiting === 'pelanggan').length,
      tagihan: invoices.filter((i) => i.status === 'belum-dibayar').length,
    }
  }, [api], version)
  return data ?? { hosting: 0, domain: 0, email: 0, tiket: 0, tagihan: 0 }
}
