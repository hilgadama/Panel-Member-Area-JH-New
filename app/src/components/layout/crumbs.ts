import type { Crumb } from './Topbar'

const TITLES: Record<string, string> = {
  hosting: 'Website & Hosting', domain: 'Domain', vps: 'Cloud VPS', email: 'Email', 'ai-builder': 'AI Builder',
  tagihan: 'Tagihan', tiket: 'Tiket bantuan', integrasi: 'Integrasi', profil: 'Profil & keamanan', pesan: 'Pesan layanan', masuk: 'Masuk', daftar: 'Daftar',
}
export const HOSTING_SECTIONS: { slug: string; label: string }[] = [
  { slug: '', label: 'Ringkasan' }, { slug: 'aplikasi', label: 'Website & aplikasi' }, { slug: 'database', label: 'Database' }, { slug: 'ftp', label: 'FTP' },
  { slug: 'email', label: 'Email' }, { slug: 'file-manager', label: 'File manager' }, { slug: 'keamanan', label: 'Keamanan' }, { slug: 'pengaturan', label: 'Pengaturan' },
]

export function hostingIdFrom(pathname: string): string | undefined {
  return pathname.match(/^\/hosting\/([^/]+)/)?.[1]
}

export function crumbsFor(pathname: string, hostingName: string | undefined): Crumb[] {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0) return [{ label: 'Ringkasan' }]
  const root = parts[0]
  if (root === 'hosting' && parts[1]) {
    const section = HOSTING_SECTIONS.find((s) => s.slug === (parts[2] ?? ''))?.label ?? 'Ringkasan'
    return [{ label: 'Website & Hosting', href: '/hosting' }, { label: hostingName ?? '…', href: `/hosting/${parts[1]}` }, { label: section }]
  }
  return [{ label: TITLES[root] ?? 'Halaman tidak ditemukan' }]
}
