import type { Order } from '../api/PanelApi'
import type { EmailPlanName } from '../api/types'
import type { Plan } from '../pages/planCards'

export type Need = 'website' | 'email' | 'game' | 'aplikasi'

/** Pertanyaan pertama: apa yang mau dibuat, dengan bahasa sehari-hari. Hint menjelaskan contohnya. */
export const NEEDS: { id: Need; label: string; hint: string }[] = [
  { id: 'website', label: 'Bikin website', hint: 'Toko online, profil usaha, blog, dan lainnya' },
  { id: 'aplikasi', label: 'Jalankan aplikasi', hint: 'Aplikasi atau sistem buatanmu, online 24 jam' },
  { id: 'email', label: 'Email pakai nama usahamu', hint: 'Contoh: halo@usahamu.com' },
  { id: 'game', label: 'Main game bareng teman', hint: 'Server Minecraft, Palworld, dan lainnya' },
]

export type Answer = { id: string; label: string; hint?: string; badge?: string; /** Kunci gambar untuk kartu pilihan. */ art?: string }
export type Question = { id: string; /** Nama pendek untuk ringkasan. */ short: string; question: string; answers: Answer[]; /** Pilihan yang sudah terpilih saat langkah dibuka, biasanya yang kami sarankan. */ defaultId?: string }

/** Jenis website. Aplikasi yang dipakai tidak ditanyakan: pelanggan non-teknis, jadi kami yang menyarankan. */
type Jenis = 'toko' | 'perusahaan' | 'sekolah' | 'portofolio' | 'lain'
const JENIS: Question = { id: 'jenis', short: 'Jenis website', question: 'Website apa yang mau kamu bikin?', answers: [
  { id: 'toko', label: 'Toko online', hint: 'Jualan produk dan terima pesanan', art: 'toko' },
  { id: 'perusahaan', label: 'Website usaha', hint: 'Profil, layanan, dan kontak usahamu', art: 'perusahaan' },
  { id: 'sekolah', label: 'Sekolah atau organisasi', hint: 'Info, berita, dan pendaftaran', art: 'sekolah' },
  { id: 'portofolio', label: 'Portofolio atau blog', hint: 'Pamerkan karya, atau tulis ceritamu', art: 'portofolio' },
  { id: 'lain', label: 'Lainnya', hint: 'Komunitas, acara, atau yang lain', art: 'lain' },
] }
const UKURAN: Record<Jenis, Question> = {
  toko: { id: 'ukuran', short: 'Pengunjung', question: 'Seramai apa tokomu nanti?', answers: [
    { id: '0', label: 'Baru mulai', hint: 'Di bawah 1.000 pengunjung per bulan' }, { id: '1', label: 'Mulai ramai', hint: 'Ribuan pengunjung per bulan' }, { id: '2', label: 'Sudah ramai', hint: 'Puluhan ribu pengunjung per bulan' },
  ] },
  perusahaan: { id: 'ukuran', short: 'Pengunjung', question: 'Kira-kira seramai apa pengunjung websitemu?', answers: [
    { id: '0', label: 'Baru mulai', hint: 'Di bawah 1.000 pengunjung per bulan' }, { id: '1', label: 'Mulai ramai', hint: 'Ribuan pengunjung per bulan' }, { id: '2', label: 'Sudah ramai', hint: 'Puluhan ribu pengunjung per bulan' },
  ] },
  sekolah: { id: 'ukuran', short: 'Pengunjung', question: 'Berapa orang yang akan membuka websitemu?', answers: [
    { id: '0', label: 'Ratusan orang', hint: 'Siswa dan orang tua dalam satu sekolah' }, { id: '1', label: 'Ribuan orang', hint: 'Beberapa unit atau cabang' }, { id: '2', label: 'Puluhan ribu orang', hint: 'Yayasan atau lembaga besar' },
  ] },
  portofolio: { id: 'ukuran', short: 'Pengunjung', question: 'Seberapa banyak yang akan melihat karyamu?', answers: [
    { id: '0', label: 'Baru mulai', hint: 'Di bawah 1.000 pengunjung per bulan' }, { id: '1', label: 'Mulai dikenal', hint: 'Ribuan pengunjung per bulan' }, { id: '2', label: 'Sudah banyak yang lihat', hint: 'Puluhan ribu pengunjung per bulan' },
  ] },
  lain: { id: 'ukuran', short: 'Pengunjung', question: 'Kira-kira berapa orang yang akan datang?', answers: [
    { id: '0', label: 'Sedikit dulu', hint: 'Di bawah 1.000 pengunjung per bulan' }, { id: '1', label: 'Lumayan banyak', hint: 'Ribuan pengunjung per bulan' }, { id: '2', label: 'Banyak sekali', hint: 'Puluhan ribu pengunjung per bulan' },
  ] },
}
/** Pertanyaan kebutuhan yang menentukan aplikasi: sekolah bisa butuh kelas online, komunitas bisa butuh forum. */
const FOKUS: Partial<Record<Jenis, Question>> = {
  sekolah: { id: 'fokus', short: 'Kebutuhan', question: 'Website sekolahmu nanti dipakai buat apa?', answers: [
    { id: 'info', label: 'Info dan berita', hint: 'Profil sekolah, pengumuman, galeri kegiatan' }, { id: 'belajar', label: 'Belajar online', hint: 'Kelas, tugas, dan nilai siswa' },
  ] },
  lain: { id: 'fokus', short: 'Kebutuhan', question: 'Websitenya mau dipakai buat apa?', answers: [
    { id: 'forum', label: 'Komunitas atau forum', hint: 'Anggota bisa ngobrol dan diskusi' }, { id: 'umum', label: 'Halaman informasi', hint: 'Acara, undangan, atau keperluan lain' },
  ] },
}

const OTHER: Record<Exclude<Need, 'website'>, Question[]> = {
  email: [
    { id: 'ukuran', short: 'Jumlah email', question: 'Berapa orang yang butuh alamat email?', answers: [
      { id: '0', label: 'Sampai 5 orang' }, { id: '1', label: '6 sampai 25 orang' }, { id: '2', label: 'Lebih dari 25 orang' },
    ] },
    { id: 'domain', short: 'Domain', question: 'Sudah punya nama website (domain)?', answers: [
      { id: 'punya', label: 'Sudah punya', hint: 'Contoh: usahamu.com' }, { id: 'belum', label: 'Belum punya', hint: 'Tenang, kami bantu daftarkan' },
    ] },
  ],
  game: [
    { id: 'judul', short: 'Game', question: 'Mau main game apa?', answers: [
      { id: 'Minecraft', label: 'Minecraft' }, { id: 'Palworld', label: 'Palworld' }, { id: 'lain', label: 'Game lain' },
    ] },
    { id: 'ukuran', short: 'Pemain', question: 'Berapa orang yang main bareng?', answers: [
      { id: '0', label: 'Sampai 10 orang', hint: 'Main bareng teman dekat' }, { id: '1', label: 'Sampai 40 orang', hint: 'Satu komunitas kecil' }, { id: '2', label: 'Sampai 100 orang', hint: 'Server ramai' },
    ] },
  ],
  aplikasi: [
    { id: 'urus', short: 'Pengelola', question: 'Siapa yang mengurus aplikasinya nanti?', answers: [
      { id: 'jagoan', label: 'Tim Jagoan aja', hint: 'Kamu tinggal pakai, urusan teknis kami yang pegang' }, { id: 'sendiri', label: 'Tim IT-ku sendiri', hint: 'Kamu dapat akses penuh ke servernya' },
    ] },
    { id: 'os', short: 'Sistem', question: 'Aplikasimu jalan di sistem apa?', answers: [
      { id: 'linux', label: 'Linux atau belum tahu', hint: 'Kalau ragu, pilih ini. Kami yang cek' }, { id: 'windows', label: 'Windows', hint: 'Remote Desktop, lisensi sudah termasuk' },
    ] },
  ],
}

/** Daftar pertanyaan lanjutan. Website: jenisnya dulu, lalu kebutuhan khusus (bila ada), lalu seramai apa. */
export function questionsFor(need: Need, a: Record<string, string> = {}): Question[] {
  if (need !== 'website') return OTHER[need]
  const j = a.jenis as Jenis | undefined
  if (!j || !(j in UKURAN)) return [JENIS]
  return [JENIS, ...(FOKUS[j] ? [FOKUS[j]!] : []), UKURAN[j]]
}

export type Catalog = { hosting: Plan[]; vps: { kvm: Plan[]; managed: Plan[]; windows: Plan[] }; email: (Plan & { id: EmailPlanName })[]; game: Plan[] }
export type Rekomendasi = {
  /** Aplikasi website yang kami pilihkan, misalnya WordPress. */
  app?: string
  /** Alasan singkat memilih aplikasi itu, dalam bahasa awam. */
  appReason?: string
  title: string; plan: Plan; reason: string; perks: string[]; scene: 'domain' | 'hosting' | 'vps'
  /** Tombolnya membuat tagihan dari pesanan ini. */
  order: Order
  /** Email butuh nama domain dulu: milik sendiri, atau domain baru yang ikut dipesan. */
  askDomain?: 'punya' | 'baru'
  /** Isian awal untuk langkah konfigurasi: nama website atau nama server. Pelanggan boleh mengubahnya. */
  config?: { kind: 'website' | 'server'; name: string }
}

const WEB_REASON: Record<Jenis, string[]> = {
  toko: ['Ruang lega buat toko yang baru buka, plus backup otomatis tiap hari.', 'Cukup kuat buat pengunjung yang mulai ramai dan pesanan rutin.', 'Tenaga besar buat toko yang sudah ramai, tetap ngebut di jam sibuk.'],
  perusahaan: ['Pas buat website usaha yang baru mulai dikenal.', 'Tetap cepat waktu pengunjung mulai ramai.', 'Tenaga besar buat pengunjung puluhan ribu per bulan.'],
  sekolah: ['Cukup buat info, berita, dan galeri kegiatan sekolah.', 'Lega buat banyak berita, pendaftaran, dan kelas online.', 'Kuat buat sekolah dengan ribuan pengunjung tiap bulan.'],
  portofolio: ['Ruang lega buat karya dan tulisanmu.', 'Tetap ngebut walau karyamu mulai banyak dilihat.', 'Siap buat portofolio dengan puluhan ribu pengunjung.'],
  lain: ['Cukup buat komunitas atau acara yang baru mulai.', 'Lega buat anggota dan halaman yang terus bertambah.', 'Kuat buat komunitas dengan banyak anggota aktif.'],
}
/** Alasan memilih aplikasi, dalam bahasa awam. */
const APP_REASON: Record<string, string> = {
  WooCommerce: 'Toko lengkap di atas WordPress: keranjang, pembayaran, dan stok produk. Paling banyak dipakai penjual online.',
  WordPress: 'Paling mudah diubah sendiri, tanpa koding, dengan ribuan tema siap pakai.',
  Moodle: 'Khusus belajar online: kelas, tugas, dan nilai siswa tersusun rapi.',
  Flarum: 'Forum komunitas yang ringan dan enak dipakai, termasuk dari HP.',
}
/** Aplikasi yang kami pilihkan: dari jenis website dan kebutuhannya. */
const appFor = (j: Jenis, a: Record<string, string>) => (j === 'toko' ? 'WooCommerce' : j === 'sekolah' && a.fokus === 'belajar' ? 'Moodle' : j === 'lain' && a.fokus === 'forum' ? 'Flarum' : 'WordPress')
/** Paket hosting menurut keramaian. Aplikasi yang lebih berat (toko, kelas, forum) mulai dari Superstar. */
const MIN_TIER: Record<string, number> = { WooCommerce: 1, Moodle: 1, Flarum: 1 }
const WEB_BASE: Record<Jenis, string[]> = {
  toko: ['Backup otomatis tiap hari', 'SSL gratis'], perusahaan: ['Email dengan nama usahamu', 'SSL gratis'], sekolah: ['Email dengan nama lembagamu', 'SSL gratis'],
  portofolio: ['SSL gratis', 'Tim support siap bantu 24 jam'], lain: ['SSL gratis', 'Tim support siap bantu 24 jam'],
}
/** Nama awal website; jadi alamat sementara dan boleh diganti pelanggan. */
const SITE_NAME: Record<Jenis, string> = { toko: 'Tokoku', perusahaan: 'Usahaku', sekolah: 'Sekolahku', portofolio: 'Karyaku', lain: 'Websiteku' }
const SITE_NAME_APP: Record<string, string> = { Moodle: 'Kelasku', Flarum: 'Komunitasku' }

/** Satu saran paket dari semua jawaban. Katalog dikirim dari luar supaya harga tidak ganda. */
export function recommend(need: Need, a: Record<string, string>, c: Catalog): Rekomendasi {
  if (need === 'website') {
    const jenis: Jenis = a.jenis && a.jenis in UKURAN ? (a.jenis as Jenis) : 'lain'
    const app = appFor(jenis, a)
    const tier = Math.max(Number(a.ukuran) || 0, MIN_TIER[app] ?? 0)
    const plan = c.hosting[tier]
    const name = SITE_NAME_APP[app] ?? SITE_NAME[jenis]
    /** WooCommerce berjalan di atas WordPress. */
    const tech = app === 'WooCommerce' || app === 'WordPress' ? ('WordPress' as const) : ('CMS' as const)
    const order = { kind: 'hosting' as const, plan: plan.name.replace(/^Hosting /, ''), priceMonthly: plan.price, months: 1, domain: `${name.toLowerCase()}.jagoanweb.id`, newDomain: false, domainPrice: 0,
      site: { name, tech, ...(tech === 'CMS' ? { app } : {}) } }
    return { title: plan.name, plan, scene: 'hosting', app, appReason: APP_REASON[app], reason: WEB_REASON[jenis][tier], perks: [`${app} langsung terpasang`, ...WEB_BASE[jenis], 'Domain sendiri bisa dipasang kapan saja'], order, config: { kind: 'website', name } }
  }
  const tier = Number(a.ukuran) || 0
  if (need === 'email') {
    const plan = c.email[tier]
    return { title: plan.name, plan, scene: 'domain', reason: 'Pelanggan lebih percaya kalau kamu bales email dari alamat usahamu sendiri.',
      perks: [a.domain === 'belum' ? 'Sekalian daftarkan domain' : 'Langsung pakai domainmu', 'Bisa dibuka di HP dan laptop', 'Anti spam bawaan', 'Tambah anggota tim kapan saja'],
      order: { kind: 'email', plan: plan.id, priceMonthly: plan.price, months: 1, domain: '', newDomain: a.domain === 'belum', domainPrice: 0 }, askDomain: a.domain === 'belum' ? 'baru' : 'punya' }
  }
  if (need === 'game') {
    const plan = c.game[tier]
    const named = a.judul && a.judul !== 'lain'
    return { title: `${plan.name} untuk ${named ? a.judul : 'main bareng'}`, plan, scene: 'vps', reason: `Server sendiri buat ${named ? a.judul : 'game pilihanmu'}. Lokasinya di Indonesia, jadi minim lag.`, perks: ['Pasang mod dengan mudah', 'Nyala 24 jam', 'Terlindung dari serangan DDoS', 'Bisa naik paket kapan saja'],
      order: { kind: 'server', product: 'Server Game', plan: plan.name, priceMonthly: plan.price, months: 1, os: named ? `${a.judul} server` : 'Ubuntu 24.04', name: named ? `${a.judul!.toLowerCase()}-server` : 'game-server' }, config: { kind: 'server', name: named ? `${a.judul!.toLowerCase()}-server` : 'game-server' } }
  }
  if (a.os === 'windows') {
    const plan = c.vps.windows[0]
    return { title: `VPS ${plan.name}`, plan, scene: 'vps', reason: 'Windows Server siap pakai, tinggal masuk lewat Remote Desktop.', perks: ['Lisensi Windows sudah termasuk', 'Kapasitas bisa ditambah', 'Backup mingguan', 'Tim support siap bantu 24 jam'],
      order: { kind: 'server', product: 'VPS Windows', plan: plan.name, priceMonthly: plan.price, months: 1, os: 'Windows Server 2022', name: 'server-kantor' }, config: { kind: 'server', name: 'server-kantor' } }
  }
  if (a.urus === 'sendiri') {
    const plan = c.vps.kvm[0]
    return { title: `Cloud VPS ${plan.name}`, plan, scene: 'vps', reason: 'Akses penuh buat tim IT-mu mengatur server dan aplikasinya sendiri.', perks: ['Akses root penuh', 'Kapasitas bisa ditambah', 'Bebas pilih sistem operasi', 'Tim support siap bantu 24 jam'],
      order: { kind: 'server', product: 'Cloud VPS KVM', plan: plan.name, priceMonthly: plan.price, months: 1, os: 'Ubuntu 24.04', name: 'server-aplikasi' }, config: { kind: 'server', name: 'server-aplikasi' } }
  }
  const plan = c.vps.managed[0]
  return { title: `VPS ${plan.name}`, plan, scene: 'vps', reason: 'Server khusus buat aplikasimu. Urusan teknisnya kami yang pegang.', perks: ['Update dan keamanan kami urus', 'Dipantau 24 jam', 'Kapasitas bisa ditambah', 'Tim support siap bantu 24 jam'],
    order: { kind: 'server', product: 'VPS Managed', plan: plan.name, priceMonthly: plan.price, months: 1, os: 'Ubuntu 24.04', name: 'server-aplikasi' }, config: { kind: 'server', name: 'server-aplikasi' } }
}
