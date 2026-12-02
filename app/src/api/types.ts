export type Customer = { id: string; name: string; firstName: string; email: string; phone: string }

export type ServiceKind = 'web' | 'domain' | 'mail'
export type ServiceStatus = 'aktif' | 'menunggu-pembayaran' | 'menunggu-data' | 'berhenti' | 'berakhir'
export type Service = {
  id: string; kind: ServiceKind; name: string; meta: string
  status: ServiceStatus; statusLabel: string; until: string | null
  action: 'Kelola' | 'Bayar' | 'Lengkapi'; href: string
}

export type Invoice = { id: string; number: string; amount: number; dueDate: string; status: 'belum-dibayar' | 'lunas'; description: string }
export type Ticket = { id: string; number: string; subject: string; note: string; awaiting: 'pelanggan' | 'cs' | 'selesai'; category: string; message: string }
export type NewTicket = { subject: string; category: string; message: string }
export type Announcement = { id: string; badge: 'Baru' | 'Info'; title: string; date: string }
export type AttentionItem = { id: string; kind: 'berhenti' | 'kuota' | 'dokumen' | 'jatuh-tempo'; title: string; detail: string; actionLabel: string; href: string }

export type HostingSummary = { id: string; domain: string; plan: string; priceMonthly: number; dueDate: string | null; status: ServiceStatus; statusLabel: string }
export type Usage = { label: 'CPU' | 'RAM' | 'Storage'; used: number; total: number; unit: string }
export type HostingDetail = HostingSummary & { usage: Usage[] }
export type HostingApp = { id: string; name: string; domain: string; tech: 'WordPress' | 'Docker' | 'Node.js' | 'Kode sendiri'; status: 'aktif' | 'berhenti' | 'deploy' }

export type DomainItem = { id: string; name: string; type: 'dibeli' | 'luar'; status: ServiceStatus; statusLabel: string; expires: string | null; priceYear: number | null; autoRenew: boolean }
export type Mailbox = { id: string; address: string; usedGb: number; quotaGb: number }
export type DatabaseItem = { id: string; name: string; engine: 'MySQL' | 'PostgreSQL'; sizeMb: number }
export type FtpAccount = { id: string; username: string; directory: string }
export type McpToken = { id: string; name: string; lastUsed: string | null }
export type ActivityItem = { id: string; text: string; at: string }
export type SessionItem = { id: string; device: string; place: string; current: boolean }
export type AiProject = { id: string; name: string; status: 'Draf siap' | 'Diterbitkan'; createdAt: string }
