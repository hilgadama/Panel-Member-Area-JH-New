import type { DomainItem } from '../api/types'

export type DomainSection = { slug: string; label: string; /** Hanya untuk domain yang dibeli di Jagoan Hosting. */ dibeli?: boolean }

/** Bagian yang dikelola per domain: dipakai tombol Kelola, sub-sidebar, dan jejak halaman. */
export const DOMAIN_MENU: DomainSection[] = [
  { slug: 'kontak', label: 'Informasi Kontak', dibeli: true },
  { slug: 'dns', label: 'DNS' },
  { slug: 'nameserver', label: 'Nameserver' },
  { slug: 'forwarding', label: 'Forwarding' },
  { slug: 'transfer', label: 'Transfer Domain', dibeli: true },
  { slug: 'perpanjang', label: 'Perpanjang Domain', dibeli: true },
]

export const domainMenuFor = (type: DomainItem['type']): DomainSection[] => DOMAIN_MENU.filter((s) => type === 'dibeli' || !s.dibeli)
