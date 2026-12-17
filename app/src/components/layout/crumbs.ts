import type { Crumb } from './Topbar'
import { akunPlace } from '../../lib/akunMenu'
import { DOMAIN_MENU } from '../../lib/domainMenu'

const TITLES: Record<string, string> = {
  hosting: 'Website dan Aplikasi', website: 'Website dan Aplikasi', domain: 'Domain', vps: 'VPS', email: 'Email', 'ai-builder': 'AI Builder', addon: 'Addon',
  tagihan: 'Tagihan', tiket: 'Tiket', integrasi: 'Integrasi', profil: 'Profil & keamanan', pesan: 'Pesan layanan', masuk: 'Masuk', daftar: 'Daftar',
}
/** Satu bagian menu. `children` menjadikannya grup berisi submenu; `tab` dan `crumb` menamai item itu di tab HP dan jejak halaman bila beda dari `label`. */
export type Section = { slug: string; label: string; crumb?: string; tab?: string; children?: Section[] }

export const HOSTING_SECTIONS: Section[] = [
  { slug: '', label: 'Dashboard' },
  { slug: 'aplikasi', label: 'Daftar Website' },
  { slug: 'database', label: 'Database', children: [{ slug: 'database', label: 'MySQL', tab: 'MySQL' }, { slug: 'database/postgresql', label: 'PostgreSQL' }] }, { slug: 'ftp', label: 'FTP' },
  { slug: 'webserver', label: 'Web Server', children: [{ slug: 'webserver', label: 'Konfigurasi', crumb: 'Web Server', tab: 'Web Server' }, { slug: 'webserver/php', label: 'PHP', crumb: 'PHP' }] },
  { slug: 'email', label: 'Email' }, { slug: 'backup', label: 'Backup' }, { slug: 'file-manager', label: 'File manager' }, { slug: 'cache', label: 'Cache' }, { slug: 'keamanan', label: 'Keamanan' }, { slug: 'pengaturan', label: 'Pengaturan' },
]

/** Daftar halaman yang bisa dibuka (grup diganti anak-anaknya). */
export const leafSections = (list: Section[]): Section[] => list.flatMap((s) => s.children ?? [s])
export const sectionLabel = (list: Section[], slug: string): string | undefined => { const f = leafSections(list).find((x) => x.slug === slug); return f?.crumb ?? f?.label }

/** Menu satu website, tampil di sidebar hosting setelah sebuah website dipilih. */
export const SITE_SECTIONS: Section[] = [
  { slug: '', label: 'Ringkasan' }, { slug: 'file-manager', label: 'File manager' }, { slug: 'logs', label: 'Log' }, { slug: 'ssl', label: 'SSL' }, { slug: 'cron', label: 'Cron Job' },
  { slug: 'webserver', label: 'Web Server', children: [{ slug: 'webserver/vhost', label: 'VHost', tab: 'Web Server' }] },
  { slug: 'domain', label: 'Domain', children: [{ slug: 'domain', label: 'Kelola domain' }, { slug: 'domain/redirect', label: 'Redirect' }] },
  { slug: 'migrasi', label: 'Migrasi' },
]
export function siteIdFrom(pathname: string): string | undefined {
  return pathname.match(/^\/hosting\/[^/]+\/website\/([^/]+)/)?.[1]
}

const SUB_TITLES: Record<string, string> = {
  'hosting/migrasi': 'Migrasi', 'website/cms': 'Website Siap Pakai', 'website/aplikasi': 'Aplikasi & Tools', 'website/source-code': 'Website Custom', 'domain/dns': 'DNS', 'hosting/perpanjang': 'Perpanjang', 'hosting/beli': 'Beli hosting baru', 'domain/daftar': 'Cari domain', 'domain/transfer': 'Transfer',
  'domain/eksternal': 'Domain eksternal', 'domain/early-renewal': 'Early renewal', 'vps/produk': 'Produk VPS', 'email/beli': 'Beli email', 'ai-builder/beli': 'Beli AI Builder', 'email/early-renewal': 'Early renewal',
}

export function hostingIdFrom(pathname: string): string | undefined {
  const id = pathname.match(/^\/hosting\/([^/]+)/)?.[1]
  return id && id !== 'daftar' && !SUB_TITLES[`hosting/${id}`] ? id : undefined
}

const DOMAIN_SECTIONS: Record<string, string> = { '': 'Ringkasan', ...Object.fromEntries(DOMAIN_MENU.map((d) => [d.slug, d.label])) }
const EMAIL_SECTIONS: Record<string, string> = { '': 'Akun email', dns: 'DNS email', pengaturan: 'Pengaturan' }
export function emailIdFrom(pathname: string): string | undefined {
  const id = pathname.match(/^\/email\/([^/]+)/)?.[1]
  return id && !SUB_TITLES[`email/${id}`] ? id : undefined
}

const VPS_SECTIONS: Record<string, string> = { '': 'Ringkasan', konsol: 'Konsol', snapshot: 'Snapshot', firewall: 'Firewall', jaringan: 'Jaringan', pengaturan: 'Pengaturan' }
export function vpsIdFrom(pathname: string): string | undefined {
  const id = pathname.match(/^\/vps\/([^/]+)/)?.[1]
  return id && !SUB_TITLES[`vps/${id}`] ? id : undefined
}

export function domainIdFrom(pathname: string): string | undefined {
  const id = pathname.match(/^\/domain\/([^/]+)/)?.[1]
  return id && !SUB_TITLES[`domain/${id}`] ? id : undefined
}

/** Halaman detail yang dibuka dari Dashboard hosting: alamat → judul. */
export const DASHBOARD_DETAIL: Record<string, string> = { paket: 'Informasi Paket', resource: 'Pemakaian Resource' }

export function crumbsFor(pathname: string, hostingName: string | undefined, domainName?: string, emailName?: string, vpsName?: string, siteName?: string, kabarName?: string): Crumb[] {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0) return [{ label: 'Beranda' }]
  const root = parts[0]
  if (pathname === '/hosting/daftar') return [{ label: 'Hosting' }]
  const sub = SUB_TITLES[`${root}/${parts[1]}`]
  if (sub) return [{ label: TITLES[root], href: root === 'website' ? '/hosting' : `/${root}` }, { label: sub }]
  // Pengumuman berdiri sendiri, jadi jejaknya mulai dari Beranda.
  if (parts[0] === 'akun' && parts[1] === 'pengumuman') {
    const awal = { label: 'Beranda', href: '/' }
    return parts[2] ? [awal, { label: 'Pengumuman', href: '/akun/pengumuman' }, { label: kabarName ?? '…' }] : [awal, { label: 'Pengumuman' }]
  }
  if (root === 'akun') {
    const head = { label: 'Akun', href: '/akun' }
    const place = akunPlace(pathname)
    if (!place) return parts[1] === 'tagihan' && parts[2] ? [head, { label: 'Tagihan', href: '/akun/tagihan' }, { label: parts[2] === 'bayar' ? 'Bayar beberapa tagihan' : 'Detail tagihan' }] : [head]
    const { section, item } = place
    if (!item) return [head, { label: section.label, href: section.items[0].to }, { label: parts[2] === 'bayar' ? 'Bayar beberapa tagihan' : 'Detail tagihan' }]
    return item === section.items[0] ? [head, { label: section.label }] : [head, { label: section.label, href: section.items[0].to }, { label: item.label }]
  }
  if (root === 'email' && parts[1]) {
    return [{ label: 'Email', href: '/email' }, { label: emailName ?? '…', href: `/email/${parts[1]}` }, { label: EMAIL_SECTIONS[parts[2] ?? ''] ?? 'Akun email' }]
  }
  if (root === 'vps' && parts[1]) {
    return [{ label: 'VPS', href: '/vps' }, { label: vpsName ?? '…', href: `/vps/${parts[1]}` }, { label: VPS_SECTIONS[parts[2] ?? ''] ?? 'Ringkasan' }]
  }
  if (root === 'domain' && parts[1]) {
    return [{ label: 'Domain', href: '/domain' }, { label: domainName ?? '…', href: `/domain/${parts[1]}` }, { label: DOMAIN_SECTIONS[parts[2] ?? ''] ?? 'Ringkasan' }]
  }
  if (root === 'hosting' && parts[1] && parts[2] === 'website' && parts[3]) {
    return [{ label: 'Website dan Aplikasi', href: '/hosting' }, { label: hostingName ?? '…', href: `/hosting/${parts[1]}/aplikasi` }, { label: siteName ?? '…', href: `/hosting/${parts[1]}/website/${parts[3]}` }, { label: sectionLabel(SITE_SECTIONS, parts.slice(4).join('/')) ?? 'Ringkasan' }]
  }
  if (root === 'hosting' && parts[1] && !SUB_TITLES[`hosting/${parts[1]}`]) {
    const head = [{ label: 'Website dan Aplikasi', href: '/hosting' }, { label: hostingName ?? '…', href: `/hosting/${parts[1]}` }]
    /** Halaman detail dibuka dari Dashboard, jadi Dashboard tetap ada di jejak. */
    if (parts[2] && DASHBOARD_DETAIL[parts[2]] && parts.length === 3) return [...head, { label: 'Dashboard', href: `/hosting/${parts[1]}` }, { label: DASHBOARD_DETAIL[parts[2]] }]
    const section = sectionLabel(HOSTING_SECTIONS, parts.slice(2).join('/')) ?? 'Dashboard'
    return [...head, { label: section }]
  }
  return [{ label: TITLES[root] ?? 'Halaman tidak ditemukan' }]
}
