import type { Order } from '../api/PanelApi'
import type { EmailPlanName } from '../api/types'
import type { Plan } from '../pages/planCards'

export type Need = 'website' | 'email' | 'game' | 'aplikasi'

/** Pertanyaan pertama: hal konkret yang mau dibuat. Tanpa deskripsi, labelnya sudah cukup jelas. */
export const NEEDS: { id: Need; label: string }[] = [
  { id: 'website', label: 'Website' },
  { id: 'email', label: 'Email bisnis' },
  { id: 'game', label: 'Server game' },
  { id: 'aplikasi', label: 'Server untuk aplikasi' },
]

export type Answer = { id: string; label: string; hint?: string; badge?: string }
export type Question = { id: string; /** Nama pendek untuk penunjuk langkah dan ringkasan. */ short: string; question: string; answers: Answer[]; /** Pilihan yang sudah terpilih saat langkah dibuka, biasanya yang kami sarankan. */ defaultId?: string }

/** Jenis website. Aplikasi yang dipakai tidak ditanyakan: pelanggan non-teknis, jadi kami yang menyarankan. */
type Jenis = 'toko' | 'perusahaan' | 'sekolah' | 'portofolio' | 'lain'
const JENIS: Question = { id: 'jenis', short: 'Jenis website', question: 'Website apa yang mau kamu buat?', answers: [
  { id: 'toko', label: 'Toko online', hint: 'Jualan produk dan terima pesanan' },
  { id: 'perusahaan', label: 'Perusahaan atau usaha', hint: 'Profil, layanan, dan kontak' },
  { id: 'sekolah', label: 'Sekolah atau lembaga', hint: 'Informasi, berita, dan pendaftaran' },
  { id: 'portofolio', label: 'Portofolio atau blog', hint: 'Karya dan tulisan pribadi' },
  { id: 'lain', label: 'Lainnya', hint: 'Komunitas, acara, atau keperluan lain' },
] }
const UKURAN: Question = { id: 'ukuran', short: 'Pengunjung', question: 'Kira-kira berapa pengunjung tokomu per bulan?', answers: [
  { id: '0', label: 'Baru mulai', hint: 'Di bawah 1.000 pengunjung' }, { id: '1', label: 'Mulai ramai', hint: 'Ribuan pengunjung' }, { id: '2', label: 'Sudah ramai', hint: 'Puluhan ribu pengunjung' },
] }

const OTHER: Record<Exclude<Need, 'website'>, Question[]> = {
  email: [
    { id: 'ukuran', short: 'Jumlah email', question: 'Berapa orang yang butuh alamat email?', answers: [
      { id: '0', label: 'Sampai 5 orang' }, { id: '1', label: '6 sampai 25 orang' }, { id: '2', label: 'Lebih dari 25 orang' },
    ] },
    { id: 'domain', short: 'Domain', question: 'Sudah punya nama domain?', answers: [
      { id: 'punya', label: 'Sudah punya', hint: 'Contoh: usahamu.com' }, { id: 'belum', label: 'Belum punya' },
    ] },
  ],
  game: [
    { id: 'judul', short: 'Game', question: 'Game apa yang mau dimainkan?', answers: [
      { id: 'Minecraft', label: 'Minecraft' }, { id: 'Palworld', label: 'Palworld' }, { id: 'lain', label: 'Game lain' },
    ] },
    { id: 'ukuran', short: 'Pemain', question: 'Berapa pemain yang main bareng?', answers: [
      { id: '0', label: 'Sampai 10 pemain' }, { id: '1', label: 'Sampai 40 pemain' }, { id: '2', label: 'Sampai 100 pemain' },
    ] },
  ],
  aplikasi: [
    { id: 'urus', short: 'Pengelola', question: 'Siapa yang akan mengurus servernya?', answers: [
      { id: 'jagoan', label: 'Tim Jagoan saja', hint: 'Kamu tinggal pakai' }, { id: 'sendiri', label: 'Tim IT kami sendiri' },
    ] },
    { id: 'os', short: 'Sistem', question: 'Aplikasinya jalan di sistem apa?', answers: [
      { id: 'linux', label: 'Linux atau belum tahu' }, { id: 'windows', label: 'Windows' },
    ] },
  ],
}

/** Daftar pertanyaan lanjutan. Website: jenisnya dulu; hanya toko online yang ditanya ramainya. */
export function questionsFor(need: Need, a: Record<string, string> = {}): Question[] {
  if (need !== 'website') return OTHER[need]
  return a.jenis === 'toko' ? [JENIS, UKURAN] : [JENIS]
}

export type Catalog = { hosting: Plan[]; vps: { kvm: Plan[]; managed: Plan[]; windows: Plan[] }; email: (Plan & { id: EmailPlanName })[]; game: Plan[] }
export type Rekomendasi = {
  /** Aplikasi website yang kami pilihkan, misalnya WordPress. */
  app?: string
  title: string; plan: Plan; reason: string; perks: string[]; scene: 'domain' | 'hosting' | 'vps'
  /** Tombolnya membuat tagihan dari pesanan ini. */
  order: Order
  /** Email butuh nama domain dulu: milik sendiri, atau domain baru yang ikut dipesan. */
  askDomain?: 'punya' | 'baru'
}

const WEB_REASON: Record<Jenis, string[]> = {
  toko: ['Ruang lega untuk toko yang baru buka, data pesanan dicadangkan tiap hari.', 'Cukup untuk pengunjung yang mulai ramai dan pesanan rutin.', 'Tenaga besar untuk pengunjung puluhan ribu dan pembeli yang ramai.'],
  perusahaan: ['Pas untuk website usaha, tetap cepat saat pengunjung bertambah.'],
  sekolah: ['Cukup untuk website sekolah: info, berita, galeri kegiatan, dan pendaftaran.'],
  portofolio: ['Cukup untuk portofolio atau blog, ruangnya lega untuk karya dan tulisan.'],
  lain: ['Cukup untuk website komunitas, acara, atau keperluan lainnya.'],
}
/** Aplikasi yang kami pilihkan per jenis website. */
const WEB_APP: Record<Jenis, string> = { toko: 'WooCommerce', perusahaan: 'WordPress', sekolah: 'WordPress', portofolio: 'WordPress', lain: 'WordPress' }
/** Toko online minimal Superstar supaya ada cadangan data harian. */
const WEB_PLAN: Record<Jenis, number[]> = { toko: [1, 1, 2], perusahaan: [0], sekolah: [0], portofolio: [0], lain: [0] }
const WEB_BASE: Record<Jenis, string[]> = {
  toko: ['Cadangan data harian', 'Gembok SSL gratis'], perusahaan: ['Email pakai nama usaha', 'Gembok SSL gratis'], sekolah: ['Email pakai nama lembaga', 'Gembok SSL gratis'],
  portofolio: ['Gembok SSL gratis', 'Bantuan 24 jam'], lain: ['Gembok SSL gratis', 'Bantuan 24 jam'],
}
const SITE_NAME: Record<Jenis, string> = { toko: 'Toko Online', perusahaan: 'Website Perusahaan', sekolah: 'Website Sekolah', portofolio: 'Portofolio', lain: 'Website Saya' }
/** Alamat sementara sampai pelanggan memasang domainnya sendiri. */
const TEMP_DOMAIN: Record<Jenis, string> = { toko: 'tokoku.jagoanweb.id', perusahaan: 'usahaku.jagoanweb.id', sekolah: 'sekolahku.jagoanweb.id', portofolio: 'karyaku.jagoanweb.id', lain: 'websiteku.jagoanweb.id' }

/** Satu saran paket dari semua jawaban. Katalog dikirim dari luar supaya harga tidak ganda. */
export function recommend(need: Need, a: Record<string, string>, c: Catalog): Rekomendasi {
  if (need === 'website') {
    const jenis = (a.jenis as Jenis) in WEB_APP ? (a.jenis as Jenis) : 'lain'
    const tier = jenis === 'toko' ? Number(a.ukuran) || 0 : 0
    const plan = c.hosting[WEB_PLAN[jenis][tier]]
    const app = WEB_APP[jenis]
    const order = { kind: 'hosting' as const, plan: plan.name.replace(/^Hosting /, ''), priceMonthly: plan.price, months: 1, domain: TEMP_DOMAIN[jenis], newDomain: false, domainPrice: 0,
      /** WooCommerce berjalan di atas WordPress. */
      site: { name: SITE_NAME[jenis], tech: 'WordPress' as const } }
    return { title: plan.name, plan, scene: 'hosting', app, reason: WEB_REASON[jenis][tier], perks: [`${app} sudah terpasang`, ...WEB_BASE[jenis], 'Bisa pasang domain sendiri nanti'], order }
  }
  const tier = Number(a.ukuran) || 0
  if (need === 'email') {
    const plan = c.email[tier]
    return { title: plan.name, plan, scene: 'domain', reason: 'Alamat email memakai nama usahamu, terlihat lebih terpercaya di mata pelanggan.',
      perks: [a.domain === 'belum' ? 'Sekalian daftarkan domain' : 'Langsung pakai domainmu', 'Bisa dibuka di HP dan laptop', 'Terlindung dari spam', 'Tambah anggota tim kapan saja'],
      order: { kind: 'email', plan: plan.id, priceMonthly: plan.price, months: 1, domain: '', newDomain: a.domain === 'belum', domainPrice: 0 }, askDomain: a.domain === 'belum' ? 'baru' : 'punya' }
  }
  if (need === 'game') {
    const plan = c.game[tier]
    const named = a.judul && a.judul !== 'lain'
    return { title: `${plan.name} untuk ${named ? a.judul : 'main bareng'}`, plan, scene: 'vps', reason: `Server sendiri untuk ${named ? a.judul : 'game pilihanmu'}, lokasinya di Indonesia jadi minim lag.`, perks: ['Pasang mod dengan mudah', 'Nyala 24 jam', 'Perlindungan dari serangan DDoS', 'Bisa naik paket kapan saja'],
      order: { kind: 'server', product: 'Server Game', plan: plan.name, priceMonthly: plan.price, months: 1, os: named ? `${a.judul} server` : 'Ubuntu 24.04', name: named ? `${a.judul!.toLowerCase()}-server` : 'game-server' } }
  }
  if (a.os === 'windows') {
    const plan = c.vps.windows[0]
    return { title: `VPS ${plan.name}`, plan, scene: 'vps', reason: 'Windows Server siap pakai, tinggal masuk lewat Remote Desktop.', perks: ['Lisensi Windows termasuk', 'Bisa ditambah kapasitasnya', 'Cadangan mingguan', 'Bantuan 24 jam'],
      order: { kind: 'server', product: 'VPS Windows', plan: plan.name, priceMonthly: plan.price, months: 1, os: 'Windows Server 2022', name: 'server-kantor' } }
  }
  if (a.urus === 'sendiri') {
    const plan = c.vps.kvm[0]
    return { title: `Cloud VPS ${plan.name}`, plan, scene: 'vps', reason: 'Akses penuh untuk tim IT-mu mengatur server dan aplikasinya.', perks: ['Akses root penuh', 'Bisa ditambah kapasitasnya', 'Pilih sistem operasi sendiri', 'Bantuan 24 jam'],
      order: { kind: 'server', product: 'Cloud VPS KVM', plan: plan.name, priceMonthly: plan.price, months: 1, os: 'Ubuntu 24.04', name: 'server-aplikasi' } }
  }
  const plan = c.vps.managed[0]
  return { title: `VPS ${plan.name}`, plan, scene: 'vps', reason: 'Server khusus untuk aplikasimu. Urusan teknisnya diurus tim Jagoan.', perks: ['Update dan keamanan diurus', 'Dipantau 24 jam', 'Bisa ditambah kapasitasnya', 'Bantuan 24 jam'],
    order: { kind: 'server', product: 'VPS Managed', plan: plan.name, priceMonthly: plan.price, months: 1, os: 'Ubuntu 24.04', name: 'server-aplikasi' } }
}
