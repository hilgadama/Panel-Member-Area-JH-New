import type {
  ActivityItem, Announcement, AttentionItem, Customer, DatabaseItem, DomainItem, FtpAccount, HostingApp, HostingDetail, HostingSummary,
  Invoice, Mailbox, McpToken, Service, SessionItem, Ticket,
} from './types'

/** Tanggal "hari ini" tetap, supaya contoh tagihan lewat jatuh tempo tidak bergeser. */
export const TODAY = '2026-12-03'

export const customer: Customer = { id: 'c1', name: 'Dorothy Rodriguez', firstName: 'Dorothy', email: 'dorothy@tokobatiksekar.com', phone: '812 3456 7890', setup: { emailVerified: true, billing: true, twoFactor: false } }

export const services: Service[] = [
  { id: 's1', kind: 'web', name: 'tokobatiksekar.com', meta: 'Web Hosting Superstar · 5 aplikasi', status: 'aktif', statusLabel: 'Aktif', until: '2026-12-18', action: 'Kelola', href: '/hosting/h1/aplikasi' },
  { id: 's2', kind: 'web', name: 'api.tokobatiksekar.com', meta: 'Web Hosting Icon', status: 'akan-terminated', statusLabel: 'Akan terminated', until: '2026-12-05', action: 'Perpanjang', href: '/akun/tagihan' },
  { id: 's3', kind: 'web', name: 'blog.tokobatiksekar.com', meta: 'Web Hosting Icon', status: 'aktif', statusLabel: 'Aktif', until: '2027-02-10', action: 'Kelola', href: '/hosting/h3/aplikasi' },
  { id: 's4', kind: 'web', name: 'katalog.rumahkopisekar.id', meta: 'Web Hosting Icon', status: 'aktif', statusLabel: 'Aktif', until: '2027-01-05', action: 'Kelola', href: '/hosting/h4/aplikasi' },
  { id: 's5', kind: 'domain', name: 'tokobatiksekar.com', meta: 'Domain · perpanjang otomatis aktif', status: 'aktif', statusLabel: 'Aktif', until: '2027-11-10', action: 'Kelola', href: '/domain' },
  { id: 's6', kind: 'domain', name: 'rumahkopisekar.id', meta: 'Domain Indonesia', status: 'menunggu-data', statusLabel: 'Menunggu data pemilik', until: null, action: 'Lengkapi', href: '/domain' },
  { id: 's7', kind: 'domain', name: 'batiksekar.id', meta: 'Domain Indonesia', status: 'aktif', statusLabel: 'Aktif', until: '2027-03-14', action: 'Kelola', href: '/domain' },
  { id: 's8', kind: 'mail', name: '@tokobatiksekar.com', meta: 'Email Bisnis · 5 akun', status: 'aktif', statusLabel: 'Aktif', until: '2027-03-02', action: 'Kelola', href: '/email' },
]

export const invoices: Invoice[] = [
  { id: 'inv-0044', number: 'INV-202611-0044', amount: 250000, dueDate: '2026-12-03', status: 'belum-dibayar', description: 'Perpanjang Web Hosting Superstar tokobatiksekar.com' },
  { id: 'inv-0030', number: 'INV-202611-0030', amount: 185000, dueDate: '2026-11-22', status: 'belum-dibayar', description: 'Web Hosting Icon api.tokobatiksekar.com' },
  { id: 'inv-0027', number: 'INV-202611-0027', amount: 145000, dueDate: '2026-11-20', status: 'lunas', description: 'Domain tokobatiksekar.com 1 tahun' },
  { id: 'inv-0025', number: 'INV-202611-0025', amount: 240000, dueDate: '2026-11-20', status: 'lunas', description: 'Email Bisnis 5 akun, 12 bulan' },
  { id: 'inv-0024', number: 'INV-202611-0024', amount: 210000, dueDate: '2026-11-20', status: 'lunas', description: 'Domain batiksekar.id 1 tahun' },
  { id: 'inv-0016', number: 'INV-202611-0016', amount: 300000, dueDate: '2026-11-15', status: 'lunas', description: 'Web Hosting Icon blog.tokobatiksekar.com' },
  { id: 'inv-0011', number: 'INV-202611-0011', amount: 300000, dueDate: '2026-11-13', status: 'lunas', description: 'Web Hosting Icon katalog.rumahkopisekar.id' },
  { id: 'inv-0010', number: 'INV-202611-0010', amount: 30350, dueDate: '2026-11-13', status: 'belum-dibayar', description: 'Biaya tambahan SSL premium' },
  { id: 'inv-0009', number: 'INV-202611-0009', amount: 210000, dueDate: '2026-11-13', status: 'lunas', description: 'Domain rumahkopisekar.id 1 tahun' },
  { id: 'inv-0008', number: 'INV-202611-0008', amount: 90000, dueDate: '2026-11-09', status: 'lunas', description: 'Backup 30 hari, 6 bulan' },
]

export const tickets: Ticket[] = [
  { id: 't1', number: '#TKT-20481', subject: 'Email tidak bisa kirim ke Gmail', note: 'Dibalas CS hari ini, 10.12', awaiting: 'pelanggan', category: 'Email', message: 'Email dari @tokobatiksekar.com mental saat dikirim ke Gmail. Mohon dicek SPF dan DKIM-nya.' },
  { id: 't2', number: '#TKT-20310', subject: 'Perpanjang domain batiksekar.id', note: 'Selesai 20 Nov 2026', awaiting: 'selesai', category: 'Domain', message: 'Mau perpanjang 2 tahun sekaligus.' },
  { id: 't3', number: '#TKT-20102', subject: 'Minta migrasi website dari hosting lama', note: 'Selesai 4 Nov 2026', awaiting: 'selesai', category: 'Hosting', message: 'Mohon bantu pindahkan website WordPress saya.' },
]

export const announcements: Announcement[] = [
  { id: 'a1', badge: 'Baru', title: 'Buat aplikasi Docker langsung dari panel', date: '2 Des 2026' },
  { id: 'a2', badge: 'Info', title: 'Pemeliharaan server Singapura 8 Des, 01.00–03.00 WIB', date: '1 Des 2026' },
]

export const attention: AttentionItem[] = [
  { id: 'at1', kind: 'berhenti', title: 'Aplikasi Twibbon Kemerdekaan berhenti', detail: 'Container berhenti 2 jam lalu di hosting tokobatiksekar.com.', actionLabel: 'Lihat detail', href: '/hosting/h1/aplikasi' },
  { id: 'at2', kind: 'kuota', title: 'Storage tokobatiksekar.com hampir penuh', detail: '4,5 dari 5 GB terpakai. Upload file baru bisa gagal.', actionLabel: 'Upgrade paket', href: '/hosting/h1/pengaturan' },
  { id: 'at3', kind: 'dokumen', title: 'rumahkopisekar.id menunggu data pemilik', detail: 'Domain .id aktif setelah KTP atau dokumen usaha diunggah.', actionLabel: 'Lengkapi data', href: '/domain' },
]

export const hostings: HostingSummary[] = [
  { id: 'h1', serviceName: 'Hosting Toko Batik', domain: 'tokobatiksekar.com', plan: 'Superstar', priceMonthly: 75000, dueDate: '2026-12-18', status: 'aktif', statusLabel: 'Aktif' },
  { id: 'h2', serviceName: 'Hosting API', domain: 'api.tokobatiksekar.com', plan: 'Icon', priceMonthly: 25000, dueDate: '2026-12-05', status: 'akan-terminated', statusLabel: 'Akan terminated' },
  { id: 'h3', serviceName: 'Hosting Blog', domain: 'blog.tokobatiksekar.com', plan: 'Icon', priceMonthly: 25000, dueDate: '2027-02-10', status: 'aktif', statusLabel: 'Aktif' },
  { id: 'h4', serviceName: 'Hosting Katalog Kopi', domain: 'katalog.rumahkopisekar.id', plan: 'Icon', priceMonthly: 25000, dueDate: '2027-01-05', status: 'aktif', statusLabel: 'Aktif' },
]

export function hostingDetail(id: string): HostingDetail {
  const base = hostings.find((h) => h.id === id) ?? hostings[0]
  const big = base.id === 'h1'
  return {
    ...base,
    usage: [
      { label: 'CPU', used: big ? 0.3 : 0.1, total: big ? 2 : 1, unit: 'Core' },
      { label: 'RAM', used: big ? 0.8 : 0.3, total: big ? 2 : 1, unit: 'GB' },
      { label: 'Storage', used: big ? 4.5 : 1.2, total: big ? 5 : 5, unit: 'GB' },
    ],
  }
}

export const apps: HostingApp[] = [
  { id: 'ap1', name: 'Toko Batik Sekar', domain: 'tokobatiksekar.com', tech: 'WordPress', status: 'aktif' },
  { id: 'ap2', name: 'Blog Batik Sekar', domain: 'blog.tokobatiksekar.com', tech: 'WordPress', status: 'aktif' },
  { id: 'ap3', name: 'Twibbon Kemerdekaan', domain: 'twibbon.tokobatiksekar.com', tech: 'Docker', status: 'berhenti' },
  { id: 'ap4', name: 'API Katalog', domain: 'api.tokobatiksekar.com', tech: 'Node.js', status: 'aktif' },
  { id: 'ap5', name: 'Landing Promo', domain: 'b6c20d5d.panel-01.xcube.id', tech: 'Kode sendiri', status: 'deploy' },
  { id: 'ap8', name: 'Promo Lebaran', domain: 'promo.tokobatiksekar.com', tech: 'WordPress', status: 'aktif' },
  { id: 'ap9', name: 'Member Area', domain: 'member.tokobatiksekar.com', tech: 'Node.js', status: 'aktif' },
  { id: 'ap10', name: 'Arsip Katalog 2025', domain: 'arsip.tokobatiksekar.com', tech: 'Kode sendiri', status: 'berhenti' },
  { id: 'ap11', name: 'Toko Reseller', domain: 'reseller.tokobatiksekar.com', tech: 'CMS', app: 'PrestaShop', status: 'aktif' },
  { id: 'ap12', name: 'Kasir Web', domain: 'kasir.tokobatiksekar.com', tech: 'Docker', status: 'aktif' },
  { id: 'ap13', name: 'Undangan Digital', domain: 'undangan.tokobatiksekar.com', tech: 'Kode sendiri', status: 'aktif' },
  { id: 'ap14', name: 'Galeri Motif', domain: 'galeri.tokobatiksekar.com', tech: 'WordPress', status: 'aktif' },
  { id: 'ap15', name: 'Lacak Pesanan', domain: 'order.tokobatiksekar.com', tech: 'Node.js', status: 'aktif' },
]

export const domains: DomainItem[] = [
  { id: 'd1', name: 'tokobatiksekar.com', type: 'dibeli', status: 'aktif', statusLabel: 'Aktif', expires: '2027-11-10', priceYear: 145000, autoRenew: true },
  { id: 'd2', name: 'batiksekar.id', type: 'dibeli', status: 'aktif', statusLabel: 'Aktif', expires: '2027-03-14', priceYear: 210000, autoRenew: false },
  { id: 'd3', name: 'rumahkopisekar.id', type: 'dibeli', status: 'menunggu-data', statusLabel: 'Menunggu data pemilik', expires: null, priceYear: 210000, autoRenew: false },
  { id: 'd4', name: 'tokoku.net', type: 'luar', status: 'aktif', statusLabel: 'DNS dikelola Jagoan', expires: null, priceYear: null, autoRenew: false },
]

export const mailboxes: Mailbox[] = [
  { id: 'm1', address: 'admin@tokobatiksekar.com', usedGb: 4.2, quotaGb: 10 },
  { id: 'm2', address: 'cs@tokobatiksekar.com', usedGb: 7.8, quotaGb: 10 },
  { id: 'm3', address: 'finance@tokobatiksekar.com', usedGb: 1.1, quotaGb: 10 },
  { id: 'm4', address: 'marketing@tokobatiksekar.com', usedGb: 2.6, quotaGb: 10 },
  { id: 'm5', address: 'info@tokobatiksekar.com', usedGb: 0.4, quotaGb: 10 },
]

export const databases: DatabaseItem[] = [
  { id: 'db1', name: 'tokobatik_wp', engine: 'MySQL', sizeMb: 120 },
  { id: 'db2', name: 'tokobatik_api', engine: 'PostgreSQL', sizeMb: 45 },
]

export const ftpAccounts: FtpAccount[] = [
  { id: 'f1', username: 'toko@tokobatiksekar.com', directory: '/public_html' },
  { id: 'f2', username: 'blog@tokobatiksekar.com', directory: '/public_html/blog' },
]

export const tokens: McpToken[] = [
  { id: 'k1', name: 'new-token', lastUsed: null },
  { id: 'k2', name: 'ical-token', lastUsed: '30 Nov 2026, 09.59' },
  { id: 'k3', name: 'tes-token', lastUsed: '30 Nov 2026, 16.13' },
]

export const activity: ActivityItem[] = [
  { id: 'ac1', text: 'SSL tokobatiksekar.com diperpanjang otomatis', at: 'Hari ini, 01.14' },
  { id: 'ac2', text: 'Kamu masuk dari Chrome di macOS', at: 'Hari ini, 08.42' },
  { id: 'ac3', text: 'Andi (tim) mengubah record MX batiksekar.id', at: '28 Nov, 10.05' },
  { id: 'ac4', text: 'Tagihan INV-202611-0027 dibayar', at: '20 Nov, 14.30' },
  { id: 'ac5', text: 'Tiket #TKT-20310 diselesaikan CS', at: '20 Nov, 09.12' },
]

export const sessions: SessionItem[] = [
  { id: 'se1', device: 'Chrome · macOS', place: 'Bandung, Indonesia', current: true },
  { id: 'se2', device: 'Safari · iPhone', place: 'Bandung, Indonesia', current: false },
]
