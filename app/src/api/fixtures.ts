import type {
  ActivityItem, Announcement, AttentionItem, Customer, DatabaseItem, DomainItem, FtpAccount, HostingApp, HostingDetail, HostingSummary,
  Invoice, Mailbox, McpToken, Service, SessionItem, Ticket,
} from './types'

/** Tanggal "hari ini" tetap, supaya contoh tagihan lewat jatuh tempo tidak bergeser. */
export const TODAY = '2026-12-03'

export const customer: Customer = { id: 'c1', name: 'Dorothy Rodriguez', firstName: 'Dorothy', email: 'dorothy@tokobatiksekar.com', phone: '812 3456 7890', setup: { emailVerified: true, billing: true, twoFactor: false } }

export const services: Service[] = [
  { id: 's1', kind: 'web', name: 'tokobatiksekar.com', meta: 'Web Hosting Superstar', status: 'aktif', statusLabel: 'Aktif', until: '2026-12-18', action: 'Kelola', href: '/hosting/h1/aplikasi', hostingId: 'h1' },
  { id: 's2', kind: 'web', name: 'rumahkopisekar.id', meta: 'Web Hosting Icon', status: 'akan-terminated', statusLabel: 'Akan terminated', until: '2026-12-05', action: 'Perpanjang', href: '/akun/tagihan', hostingId: 'h2' },
  { id: 's3', kind: 'web', name: 'tokoku.net', meta: 'Web Hosting Icon', status: 'aktif', statusLabel: 'Aktif', until: '2027-02-10', action: 'Kelola', href: '/hosting/h3/aplikasi', hostingId: 'h3' },
  { id: 's5', kind: 'domain', name: 'tokobatiksekar.com', meta: 'Domain · perpanjang otomatis aktif', status: 'aktif', statusLabel: 'Aktif', until: '2027-11-10', action: 'Kelola', href: '/domain' },
  { id: 's6', kind: 'domain', name: 'rumahkopisekar.id', meta: 'Domain Indonesia', status: 'menunggu-data', statusLabel: 'Menunggu data pemilik', until: null, action: 'Lengkapi', href: '/domain' },
  { id: 's7', kind: 'domain', name: 'batiksekar.id', meta: 'Domain Indonesia', status: 'aktif', statusLabel: 'Aktif', until: '2027-03-14', action: 'Kelola', href: '/domain' },
  { id: 's9', kind: 'vps', name: 'web-prod', meta: 'Cloud VPS KVM 2 · Ubuntu 24.04', status: 'aktif', statusLabel: 'Aktif', until: '2027-04-21', action: 'Kelola', href: '/vps/v1' },
  { id: 's10', kind: 'vps', name: 'kantor-win', meta: 'VPS Windows 1 · Windows Server 2022', status: 'aktif', statusLabel: 'Aktif', until: '2027-01-30', action: 'Kelola', href: '/vps/v2' },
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
  { id: 'a1', badge: 'Harga', title: 'Harga Web Hosting naik mulai 1 Januari 2027', detail: 'Harga paket naik sedikit mulai 1 Januari 2027. Paketmu yang masih aktif tetap pakai harga lama sampai jatuh tempo, jadi masih sempat perpanjang.', body: [{ teks: 'Mulai 1 Januari 2027, harga paket Web Hosting naik sedikit mengikuti biaya lisensi dan server. Paket yang sedang aktif tetap pakai harga lama sampai jatuh tempo.' }, { judul: 'Apa yang berubah', teks: 'Harga bulanan dan tahunan mengikuti daftar harga baru. Fitur, kapasitas, dan cara pakainya tetap sama.' }, { judul: 'Siapa yang terdampak', teks: 'Pembelian paket baru dan perpanjangan yang dilakukan setelah 1 Januari 2027.' }, { judul: 'Yang perlu kamu lakukan', teks: 'Cek tanggal jatuh tempo di menu Tagihan. Perpanjang sebelum 1 Januari 2027, dan harga lama tetap berlaku untuk periode yang kamu bayar.' }], date: '5 Des 2026' },
  { id: 'a2', badge: 'Pemeliharaan', title: 'Pemeliharaan server Singapura 12 Des, 01.00–03.00 WIB', detail: 'Kami lagi merapikan server Singapura biar websitemu tetap stabil dan cepat. Websitemu mungkin tidak terbuka sekitar 15 menit, tapi datamu aman.', body: [{ teks: 'Kami lagi merapikan perangkat server Singapura supaya websitemu tetap stabil dan cepat.' }, { judul: 'Jadwal', teks: '12 Des 2026, pukul 01.00 sampai 03.00 WIB. Websitemu mungkin tidak terbuka sekitar 15 menit di rentang waktu itu.' }, { judul: 'Siapa yang terdampak', teks: 'Hosting yang ada di server Singapura. Website dan emailnya bisa tidak terbuka sebentar.' }, { judul: 'Yang perlu kamu lakukan', teks: 'Santai, kamu tidak perlu ngapa-ngapain. File, database, dan email tetap aman. Kalau ada promo di jam itu, geser saja ke waktu lain.' }], date: '3 Des 2026' },
  { id: 'a3', badge: 'Lisensi', title: 'Lisensi cPanel diperbarui ke versi 2027', detail: 'Semua hosting kami sudah pakai lisensi cPanel versi 2027 dengan pembaruan keamanan. Jalannya otomatis, jadi kamu tidak perlu ngapa-ngapain.', body: [{ teks: 'Lisensi cPanel di semua hosting kami sudah naik ke versi 2027.' }, { judul: 'Apa yang berubah', teks: 'Kamu dapat pembaruan keamanan dan perbaikan kecil di tampilan cPanel.' }, { judul: 'Yang perlu kamu lakukan', teks: 'Tidak ada. Pembaruannya jalan otomatis, jadi website, email, dan pengaturanmu tetap seperti sebelumnya.' }], date: '1 Des 2026' },
  { id: 'a4', badge: 'Baru', title: 'Buat aplikasi Docker langsung dari panel', detail: 'Sekarang bikin aplikasi Docker bisa langsung dari panel. Pilih Docker di menu Website, isi nama image, sisanya kami yang siapkan.', body: [{ teks: 'Sekarang kamu bisa bikin aplikasi Docker langsung dari panel, tanpa repot atur server sendiri.' }, { judul: 'Cara memakainya', teks: 'Buka hostingmu, masuk ke menu Website, lalu pilih Docker saat menambah website. Isi nama image, sisanya kami yang siapkan.' }, { judul: 'Cocok untuk', teks: 'Aplikasi internal, layanan pendukung website, atau proyek yang sudah punya image Docker.' }], date: '28 Nov 2026' },
  { id: 'a5', badge: 'Pemeliharaan', title: 'Pembaruan jaringan server Jakarta 20 Nov, 02.00–03.00 WIB', detail: 'Kami lagi menambah jalur jaringan di server Jakarta. Websitemu mungkin putus sebentar, tapi datamu aman.', body: [{ teks: 'Kami lagi menambah jalur jaringan di server Jakarta. Websitemu mungkin putus sebentar, tapi datamu aman.' }], date: '15 Nov 2026' },
  { id: 'a6', badge: 'Baru', title: 'Backup otomatis harian sekarang tersedia di semua paket', detail: 'Websitemu sekarang di-backup tiap hari dan disimpan 7 hari. Kamu bisa pulihkan sendiri dari menu Backup.', body: [{ teks: 'Websitemu sekarang di-backup tiap hari dan disimpan 7 hari. Kamu bisa pulihkan sendiri dari menu Backup.' }], date: '2 Nov 2026' },
  { id: 'a7', badge: 'Lisensi', title: 'LiteSpeed Enterprise aktif di paket Superstar dan Icon', detail: 'Websitemu sekarang jalan di LiteSpeed Enterprise, jadi halaman terbuka lebih cepat. Tidak ada yang perlu kamu atur.', body: [{ teks: 'Websitemu sekarang jalan di LiteSpeed Enterprise, jadi halaman terbuka lebih cepat. Tidak ada yang perlu kamu atur.' }], date: '20 Okt 2026' },
  { id: 'a8', badge: 'Info', title: 'Jam balas tim support bertambah sampai pukul 22.00', detail: 'Tim support sekarang siap bantu setiap hari sampai pukul 22.00 WIB. Kirim tiket kapan saja, kami balas secepatnya.', body: [{ teks: 'Tim support sekarang siap bantu setiap hari sampai pukul 22.00 WIB. Kirim tiket kapan saja, kami balas secepatnya.' }], date: '8 Okt 2026' },
  { id: 'a9', badge: 'Pemeliharaan', title: 'Pemeliharaan database server Surabaya 28 Sep, 00.00–01.00 WIB', detail: 'Kami lagi merapikan database di server Surabaya. Aplikasi yang pakai database bisa lambat sebentar.', body: [{ teks: 'Kami lagi merapikan database di server Surabaya. Aplikasi yang pakai database bisa lambat sebentar.' }], date: '24 Sep 2026' },
  { id: 'a10', badge: 'Baru', title: 'Pantau pemakaian CPU dan RAM langsung dari panel', detail: 'Grafik pemakaian CPU dan RAM sekarang ada di halaman Ringkasan hostingmu, jadi kamu tahu kapan perlu upgrade.', body: [{ teks: 'Grafik pemakaian CPU dan RAM sekarang ada di halaman Ringkasan hostingmu, jadi kamu tahu kapan perlu upgrade.' }], date: '10 Sep 2026' },
  { id: 'a11', badge: 'Harga', title: 'Domain .id turun harga untuk pendaftaran baru', detail: 'Harga pendaftaran domain .id turun mulai bulan ini. Domain yang sudah kamu punya tidak berubah.', body: [{ teks: 'Harga pendaftaran domain .id turun mulai bulan ini. Domain yang sudah kamu punya tidak berubah.' }], date: '27 Agu 2026' },
  { id: 'a12', badge: 'Info', title: 'Pembayaran lewat QRIS kini bisa dari semua e-wallet', detail: 'QRIS di halaman tagihan sekarang bisa dibayar dari semua e-wallet dan m-banking yang mendukungnya.', body: [{ teks: 'QRIS di halaman tagihan sekarang bisa dibayar dari semua e-wallet dan m-banking yang mendukungnya.' }], date: '12 Agu 2026' },
  { id: 'a13', badge: 'Lisensi', title: 'Imunify360 diperbarui, pemindaian malware lebih cepat', detail: 'Pemindai malware di hostingmu sudah diperbarui. Pemindaian jalan otomatis dan hasilnya muncul di panel.', body: [{ teks: 'Pemindai malware di hostingmu sudah diperbarui. Pemindaian jalan otomatis dan hasilnya muncul di panel.' }], date: '30 Jul 2026' },
  { id: 'a14', badge: 'Baru', title: 'Migrasi website gratis dari hosting lain', detail: 'Pindah dari hosting lain sekarang gratis. Pilih Migrasi di menu Website, lalu tim kami yang pindahkan.', body: [{ teks: 'Pindah dari hosting lain sekarang gratis. Pilih Migrasi di menu Website, lalu tim kami yang pindahkan.' }], date: '15 Jul 2026' },
]

export const attention: AttentionItem[] = [
  { id: 'at1', kind: 'ditahan', title: 'Email info@tokobatiksekar.com lagi kami tahan', detail: 'Ada 1.200 email keluar dalam satu jam, jadi kami tahan dulu karena akunnya mungkin dibobol. Ganti kata sandi, lalu pengirimannya kami buka lagi.', actionLabel: 'Ganti kata sandi', href: '/email' },
  { id: 'at2', kind: 'kuota', title: 'Storage tokobatiksekar.com hampir penuh', detail: '4,5 dari 5 GB sudah terpakai. Upgrade dulu biar upload file barumu tetap lancar.', actionLabel: 'Upgrade paket', href: '/hosting/h1/pengaturan' },
  { id: 'at4', kind: 'ssl', title: 'SSL blog.tokobatiksekar.com berakhir 3 hari lagi', detail: 'Perpanjangan otomatisnya belum jalan karena DNS belum mengarah ke Jagoan Hosting. Perbaiki dulu supaya pengunjung tidak melihat peringatan "tidak aman".', actionLabel: 'Perbaiki SSL', href: '/hosting/h1/aplikasi' },
  { id: 'at6', kind: 'jatuh-tempo', title: 'Paket Web Hosting Icon habis 2 hari lagi', detail: 'Perpanjang sebelum 5 Des 2026 biar website dan datanya tetap aman. Bisa dibayar langsung dari panel.', actionLabel: 'Perpanjang', href: '/akun/tagihan' },
  { id: 'at3', kind: 'dokumen', title: 'rumahkopisekar.id menunggu data pemilik', detail: 'Unggah KTP atau dokumen usahamu, lalu domain .id langsung aktif. Pastikan fotonya jelas biar cepat diperiksa.', actionLabel: 'Lengkapi data', href: '/domain' },
]

export const hostings: HostingSummary[] = [
  { id: 'h1', serviceName: 'Hosting Toko Batik', domain: 'tokobatiksekar.com', plan: 'Superstar', priceMonthly: 75000, dueDate: '2026-12-18', status: 'aktif', statusLabel: 'Aktif' },
  { id: 'h2', serviceName: 'Hosting Kopi Sekar', domain: 'rumahkopisekar.id', plan: 'Icon', priceMonthly: 25000, dueDate: '2026-12-05', status: 'akan-terminated', statusLabel: 'Akan terminated' },
  { id: 'h3', serviceName: 'Hosting Blog', domain: 'tokoku.net', plan: 'Icon', priceMonthly: 25000, dueDate: '2027-02-10', status: 'aktif', statusLabel: 'Aktif' },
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
  { id: 'ap1', name: 'Toko Batik Sekar', domain: 'tokobatiksekar.com', tech: 'WordPress', status: 'aktif', screenshot: '/screenshots/toko-batik.jpg' },
  { id: 'ap2', name: 'Blog Batik Sekar', domain: 'blog.tokobatiksekar.com', tech: 'WordPress', status: 'aktif', screenshot: '/screenshots/blog-batik.jpg' },
  { id: 'ap3', name: 'Twibbon Kemerdekaan', domain: 'twibbon.tokobatiksekar.com', tech: 'Docker', status: 'aktif', screenshot: '/screenshots/twibbon.jpg' },
  { id: 'ap4', name: 'API Katalog', domain: 'api.tokobatiksekar.com', tech: 'Node.js', status: 'aktif', screenshot: '/screenshots/api-docs.jpg' },
  { id: 'ap5', name: 'Landing Promo', domain: 'b6c20d5d.panel-01.xcube.id', tech: 'Kode sendiri', status: 'deploy', screenshot: '/screenshots/landing.jpg' },
  { id: 'ap8', name: 'Promo Lebaran', domain: 'promo.tokobatiksekar.com', tech: 'WordPress', status: 'aktif', screenshot: '/screenshots/promo.jpg' },
  { id: 'ap9', name: 'Member Area', domain: 'member.tokobatiksekar.com', tech: 'Node.js', status: 'aktif', screenshot: '/screenshots/member.jpg' },
  { id: 'ap10', name: 'Arsip Katalog 2025', domain: 'arsip.tokobatiksekar.com', tech: 'Kode sendiri', status: 'aktif', screenshot: '/screenshots/arsip.jpg' },
  { id: 'ap11', name: 'Toko Reseller', domain: 'reseller.tokobatiksekar.com', tech: 'CMS', app: 'PrestaShop', status: 'aktif', screenshot: '/screenshots/reseller.jpg' },
  { id: 'ap12', name: 'Kasir Web', domain: 'kasir.tokobatiksekar.com', tech: 'Docker', status: 'aktif', screenshot: '/screenshots/kasir.jpg' },
  { id: 'ap13', name: 'Undangan Digital', domain: 'undangan.tokobatiksekar.com', tech: 'Kode sendiri', status: 'aktif', screenshot: '/screenshots/undangan.jpg' },
  { id: 'ap14', name: 'Galeri Motif', domain: 'galeri.tokobatiksekar.com', tech: 'WordPress', status: 'aktif', screenshot: '/screenshots/galeri.jpg' },
  { id: 'ap15', name: 'Lacak Pesanan', domain: 'order.tokobatiksekar.com', tech: 'Node.js', status: 'aktif', screenshot: '/screenshots/lacak.jpg' },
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
  { id: 'ac6', text: 'Kamu masuk dari Safari di iPhone', at: '19 Nov, 20.05' },
]

export const sessions: SessionItem[] = [
  { id: 'se1', device: 'Chrome · macOS', place: 'Bandung, Indonesia', current: true },
  { id: 'se2', device: 'Safari · iPhone', place: 'Bandung, Indonesia', current: false },
]
