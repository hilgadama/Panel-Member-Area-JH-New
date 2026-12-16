export type Customer = { id: string; name: string; firstName: string; email: string; phone: string; setup: { emailVerified: boolean; billing: boolean; twoFactor: boolean } }

export type ServiceKind = 'web' | 'domain' | 'mail' | 'vps'
export type ServiceStatus = 'aktif' | 'akan-terminated' | 'menunggu-pembayaran' | 'menunggu-data' | 'berhenti' | 'berakhir'
export type Service = {
  id: string; kind: ServiceKind; name: string; meta: string
  status: ServiceStatus; statusLabel: string; until: string | null
  action: 'Kelola' | 'Bayar' | 'Lengkapi' | 'Perpanjang'; href: string
  /** Untuk layanan hosting: id hosting, supaya website di dalamnya bisa ditampilkan di bawahnya. */
  hostingId?: string
}

export type Invoice = { id: string; number: string; amount: number; dueDate: string; status: 'belum-dibayar' | 'lunas'; description: string; /** Halaman layanan yang dibuka setelah tagihan pesanan baru dibayar. */ opens?: { to: string; label: string } }
export type Ticket = { id: string; number: string; subject: string; note: string; awaiting: 'pelanggan' | 'cs' | 'selesai'; category: string; message: string }
export type NewTicket = { subject: string; category: string; message: string }
export type Announcement = { id: string; badge: 'Harga' | 'Pemeliharaan' | 'Lisensi' | 'Baru' | 'Info'; title: string; detail?: string; /** Isi lengkap untuk halaman detail. */ body?: { judul?: string; teks: string }[]; date: string }
export type AttentionItem = { id: string; kind: 'ditahan' | 'kuota' | 'ssl' | 'login' | 'dokumen' | 'jatuh-tempo'; title: string; detail: string; actionLabel: string; href: string }

export type HostingSummary = { id: string; /** Nama layanan yang ditampilkan; kosong berarti "Web Hosting". */ serviceName?: string; domain: string; plan: string; priceMonthly: number; dueDate: string | null; status: ServiceStatus; statusLabel: string }
export type Usage = { label: 'CPU' | 'RAM' | 'Storage'; used: number; total: number; unit: string }
export type HostingDetail = HostingSummary & { usage: Usage[] }
export type HostingApp = { id: string; name: string; domain: string; tech: 'WordPress' | 'CMS' | 'Docker' | 'Node.js' | 'Kode sendiri'; /** Nama aplikasi bila tech 'CMS', misalnya Moodle. */ app?: string; /** Website tidak punya status berhenti; yang bisa berhenti adalah hostingnya. */ status: 'aktif' | 'deploy'
  /** Tangkapan layar halaman depan, diambil server secara berkala. Kosong selama belum pernah diambil. */
  screenshot?: string }

export type DomainItem = { id: string; name: string; type: 'dibeli' | 'luar'; status: ServiceStatus; statusLabel: string; expires: string | null; priceYear: number | null; autoRenew: boolean; locked?: boolean }
export type Mailbox = { id: string; address: string; usedGb: number; quotaGb: number }
export type DatabaseItem = { id: string; name: string; engine: 'MySQL' | 'PostgreSQL'; sizeMb: number }
export type FtpAccount = { id: string; username: string; directory: string }
export type McpToken = { id: string; name: string; lastUsed: string | null }
export type ActivityItem = { id: string; text: string; at: string }
export type SessionItem = { id: string; device: string; place: string; current: boolean }
/** Website yang dibuat lewat AI Builder. Satu langganan berbayar = satu website. Isinya disunting di builder.jagoanhosting.app.
 * Alamat awalnya selalu domain sementara acak di jagoanbuilder.id; domain sendiri dipasang nanti di builder. */
export type AiSite = { id: string; name: string; domain: string; status: 'belum-dibuat' | 'draf' | 'terbit'; until: string }

export type NewApp = { name: string; tech: HostingApp['tech']; app?: string; /** Domain milik pelanggan; kosong berarti subdomain sementara. */ domain?: string }
export type SiteItem = HostingApp & { hostingId: string; hostingDomain: string; hostingName: string }
export type BackupItem = { id: string; createdAt: string; sizeMb: number; kind: 'otomatis' | 'manual'; /** Yang dicadangkan; kosong berarti website. */ scope?: 'website' | 'database' | 'email' }
export type MigrationItem = { id: string; url: string; status: 'diterima' | 'diproses' | 'selesai'; createdAt: string }

export type DnsType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT'
export type DnsRecord = { id: string; type: DnsType; name: string; value: string; ttl: number }
export type NameserverState = { mode: 'jagoan' | 'sendiri'; servers: string[]; status: 'menunggu' | 'aktif' }
export type TransferItem = { id: string; name: string; status: 'menunggu' | 'diproses' | 'selesai'; createdAt: string }

export type EmailPlanName = 'Starter' | 'Bisnis' | 'Pro'
export type EmailService = { id: string; domain: string; domainId: string | null; plan: EmailPlanName; accountLimit: number; expires: string; priceYear: number; accounts: number; dnsComplete: boolean }
export type EmailAccount = { id: string; address: string; usedGb: number; quotaGb: number }
export type EmailAlias = { id: string; alias: string; target: string }
export type EmailDnsRecord = { id: 'mx' | 'spf' | 'dkim' | 'dmarc'; label: string; type: DnsType; name: string; value: string; ok: boolean }

export type VpsStatus = 'berjalan' | 'mati' | 'memulai' | 'mematikan' | 'dipasang'
export type VpsServer = { id: string; name: string; product: 'Cloud VPS KVM' | 'VPS Managed' | 'VPS Windows' | 'Server Game'; plan: string; os: string; hostname: string; ip: string; ptr: string; location: string; status: VpsStatus; uptimeDays: number; expires: string; usage: { cpu: number; ram: number; disk: number }; windows: boolean }
export type VpsSnapshot = { id: string; name: string; sizeGb: number; createdAt: string }
export type SshKey = { id: string; name: string; fingerprint: string }
export type FirewallRule = { id: string; protocol: 'TCP' | 'UDP' | 'ICMP'; port: string; source: string; action: 'izinkan' | 'tolak' }
export type VpsDomain = { domainId: string; name: string }
