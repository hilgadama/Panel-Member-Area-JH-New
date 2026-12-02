import { Cpu, Globe, Home, LifeBuoy, Mail, Plug, Receipt, Server, Sparkles, User, type LucideIcon } from 'lucide-react'
import { useApi, useApiContext } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'

export type CountKey = 'hosting' | 'domain' | 'email' | 'tiket' | 'tagihan'
export type NavItem = { id: string; label: string; to: string; icon: LucideIcon; end?: boolean; badge?: 'Segera' | 'Baru'; count?: CountKey }
export type NavGroup = { label?: string; items: NavItem[] }

export const navGroups: NavGroup[] = [
  { items: [{ id: 'ringkasan', label: 'Ringkasan', to: '/', icon: Home, end: true }] },
  {
    label: 'Layanan',
    items: [
      { id: 'hosting', label: 'Website & Hosting', to: '/hosting', icon: Server, count: 'hosting' },
      { id: 'domain', label: 'Domain', to: '/domain', icon: Globe, count: 'domain' },
      { id: 'vps', label: 'Cloud VPS', to: '/vps', icon: Cpu, badge: 'Segera' },
      { id: 'email', label: 'Email', to: '/email', icon: Mail, count: 'email' },
      { id: 'ai', label: 'AI Builder', to: '/ai-builder', icon: Sparkles, badge: 'Baru' },
    ],
  },
  {
    label: 'Akun',
    items: [
      { id: 'tagihan', label: 'Tagihan', to: '/tagihan', icon: Receipt, count: 'tagihan' },
      { id: 'tiket', label: 'Tiket bantuan', to: '/tiket', icon: LifeBuoy, count: 'tiket' },
      { id: 'integrasi', label: 'Integrasi', to: '/integrasi', icon: Plug },
      { id: 'profil', label: 'Profil & keamanan', to: '/profil', icon: User },
    ],
  },
]
export const allNavItems = navGroups.flatMap((g) => g.items)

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
