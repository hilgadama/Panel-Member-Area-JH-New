import { Activity, Building2, CreditCard, Gift, IdCard, Link2, Receipt, Settings2, ShieldCheck, Users, Link as LinkIcon, type LucideIcon } from 'lucide-react'

export type AkunItem = { to: string; label: string; icon: LucideIcon; /** Alamat tab lain di halaman yang sama. */ juga?: string[] }
export type AkunSection = { label: string; items: AkunItem[] }

/** Tiap halaman utama Akun punya sub-sidebar sendiri. Item pertama adalah halaman utamanya. */
export const AKUN_SECTIONS: AkunSection[] = [
  { label: 'Tagihan', items: [
    { to: '/akun/tagihan', label: 'Info tagihan', icon: Receipt },
    { to: '/akun/tagihan/metode', label: 'Metode pembayaran', icon: CreditCard },
    { to: '/akun/tagihan/penagihan', label: 'Data penagihan', icon: Building2 },
  ] },
  { label: 'Profil', items: [
    { to: '/akun', label: 'Informasi akun', icon: IdCard },
    { to: '/akun/bagikan', label: 'Bagikan akses akun', icon: Users },
    { to: '/akun/hubungkan', label: 'Hubungkan akun', icon: Link2 },
    { to: '/akun/keamanan', label: 'Keamanan', icon: ShieldCheck, juga: ['/akun/password'] },
    { to: '/akun/aktivitas', label: 'Aktivitas akun', icon: Activity, juga: ['/akun/aktivitas/masuk'] },
    { to: '/akun/pengaturan-notifikasi', label: 'Pengaturan notifikasi', icon: Settings2 },
  ] },
  { label: 'Afiliasi', items: [
    { to: '/akun/afiliasi', label: 'Ringkasan komisi', icon: Gift },
    { to: '/akun/afiliasi/tautan', label: 'Tautan rujukan', icon: LinkIcon },
  ] },
]

/** Bagian dan item menu untuk sebuah alamat. Detail tagihan ikut bagian Tagihan. */
export function akunPlace(pathname: string): { section: AkunSection; item?: AkunItem } | undefined {
  const path = pathname.replace(/\/$/, '')
  for (const section of AKUN_SECTIONS) {
    const item = section.items.find((i) => i.to === path || i.juga?.includes(path))
    if (item) return { section, item }
  }
  return path.startsWith('/akun/tagihan/') ? { section: AKUN_SECTIONS[0] } : undefined
}
