import type { Service } from '../api/types'

export type SaranId = 'hosting' | 'domain' | 'email' | 'vps' | 'ai' | 'migrasi' | 'tutor-website' | 'tutor-domain' | 'tutor-email'
export type Saran = { id: SaranId; image: string; title: string; body: string; cta: string; to: string; /** Halaman di luar panel, dibuka di tab baru. */ external?: boolean; label: string }

type Owned = 'web' | 'domain' | 'mail' | 'vps'
type Own = Record<Owned, number>
/** Salinan yang menyesuaikan layanan yang dimiliki. Kalau tidak ada yang cocok, dipakai `body` biasa. */
type Variasi = (own: Own) => { title?: string; body: string } | null
const KB = 'https://www.jagoanhosting.com'
const img = (n: string) => `/screenshots/rec-${n}.jpg`

const KATALOG: Record<SaranId, Saran & { owns?: Owned; more?: string; variasi?: Variasi }> = {
  hosting: { id: 'hosting', image: img('hosting'), label: 'Layanan', owns: 'web', title: 'Pasang website di hosting', more: 'Tambah hosting untuk website lain', body: 'Domainmu belum ada websitenya. Hosting siap pakai, SSL gratis, WordPress sekali klik.', cta: 'Lihat paket hosting', to: '/pesan' , variasi: (o) => (o.domain > 0 && o.web === 0 ? { title: 'Domainmu belum ada websitenya', body: 'Pasang hosting supaya domain yang sudah kamu beli langsung dipakai: SSL gratis, WordPress sekali klik.' } : null) },
  domain: { id: 'domain', image: img('domain'), label: 'Layanan', owns: 'domain', title: 'Amankan nama usahamu dengan domain', more: 'Cari domain untuk usaha lain', body: 'Cek ketersediaan nama dan daftarkan sebelum dipakai orang lain.', cta: 'Cari domain', to: '/domain/daftar' , variasi: (o) => (o.web > 0 && o.domain === 0 ? { title: 'Websitemu butuh nama sendiri', body: 'Alamat seperti usahamu.com lebih mudah diingat dan terlihat lebih profesional.' } : null) },
  email: { id: 'email', image: img('email'), label: 'Layanan', owns: 'mail', title: 'Email dengan nama usahamu', more: 'Tambah akun email untuk tim', body: 'Alamat seperti nama@usahamu.com membuat usahamu terlihat lebih terpercaya.', cta: 'Lihat paket email', to: '/email/beli' , variasi: (o) => (o.web > 0 && o.mail === 0 ? { title: 'Websitemu sudah online, lengkapi dengan email', body: 'Pelanggan lebih percaya ke nama@usahamu.com dibanding email gratisan. Siap dipakai di HP dan laptop.' } : o.mail > 0 ? { body: 'Tim bertambah? Tambah akun email baru tanpa perlu pindah paket.' } : null) },
  vps: { id: 'vps', image: img('vps'), label: 'Layanan', owns: 'vps', title: 'Butuh tenaga lebih? Coba VPS', more: 'Tambah VPS untuk aplikasi lain', body: 'Server sendiri untuk aplikasi, game, atau website yang makin ramai.', cta: 'Lihat paket VPS', to: '/vps/produk' , variasi: (o) => (o.web > 0 ? { title: 'Websitemu makin ramai? Siapkan VPS', body: 'Saat pengunjung bertambah, VPS memberi tenaga dan kendali penuh untuk websitemu.' } : null) },
  ai: { id: 'ai', image: img('ai'), label: 'Baru', title: 'Bikin website baru pakai AI Builder', body: 'Ceritakan usahamu, AI yang menyusun websitenya. Hosting dan SSL sudah termasuk.', cta: 'Coba AI Builder', to: '/ai-builder' , variasi: (o) => (o.web > 0 ? { title: 'Punya ide website lain? Coba AI Builder', body: 'Kamu sudah punya hosting. Untuk website berikutnya, ceritakan usahamu dan AI yang menyusunnya, tanpa koding.' } : o.domain > 0 ? { title: 'Domainmu bisa langsung jadi website', body: 'Ceritakan usahamu, AI yang menyusun websitenya. Hosting dan SSL sudah termasuk.' } : null) },
  migrasi: { id: 'migrasi', image: img('migrasi'), label: 'Gratis', title: 'Pindahkan website dari tempat lain', body: 'Tim Jagoan membantu memindahkan website dan datanya, tanpa website mati.', cta: 'Mulai migrasi', to: '/hosting/migrasi' , variasi: (o) => (o.web > 0 ? { title: 'Punya website lain di tempat lain?', body: 'Kumpulkan semuanya di Jagoan. Tim kami yang memindahkan, gratis, tanpa website mati.' } : null) },
  'tutor-website': { id: 'tutor-website', image: img('tutor-website'), label: 'Tutorial', title: 'Cara membuat website pertamamu', body: 'Dari pasang WordPress sampai website tampil online, lengkap dengan videonya.', cta: 'Tonton tutorial', to: KB, external: true , variasi: (o) => (o.web > 0 ? { title: 'Hostingmu sudah siap, ayo isi websitenya', body: 'Panduan memasang WordPress dan membuat halaman pertama di hosting yang sudah kamu punya.' } : o.domain > 0 ? { title: 'Dari domain jadi website, ini langkahnya', body: 'Panduan singkat memasang website di domain yang sudah kamu beli.' } : null) },
  'tutor-domain': { id: 'tutor-domain', image: img('tutor-domain'), label: 'Tutorial', title: 'Cara menghubungkan domain ke website', body: 'Arahkan domain ke hosting dalam beberapa langkah, tanpa perlu paham DNS.', cta: 'Baca panduan', to: KB, external: true , variasi: (o) => (o.web > 0 ? { title: 'Pasang domain sendiri di websitemu', body: 'Panduan mengarahkan domain ke hosting yang sudah kamu punya, tanpa perlu paham DNS.' } : null) },
  'tutor-email': { id: 'tutor-email', image: img('tutor-email'), label: 'Tutorial', title: 'Cara memakai email bisnis di HP', body: 'Atur email nama usahamu di aplikasi email HP dalam tiga langkah.', cta: 'Baca panduan', to: KB, external: true , variasi: (o) => (o.mail > 0 ? { title: 'Pakai emailmu di HP', body: 'Panduan mengatur email bisnismu di aplikasi email HP dalam tiga langkah.' } : o.web > 0 ? { title: 'Cara mengatur email usahamu di HP', body: 'Setelah websitemu online, atur email nama usahamu agar bisa dibalas dari mana saja.' } : null) },
}

/** Seberapa cocok tiap saran bagi pemilik layanan tertentu. Makin banyak layanan sejenis, makin besar pengaruhnya. */
const AFFINITY: Record<Owned, Partial<Record<SaranId, number>>> = {
  web: { email: 3, ai: 3, domain: 2, vps: 2, migrasi: 1, 'tutor-website': 2, 'tutor-domain': 1, 'tutor-email': 1 },
  domain: { hosting: 4, ai: 3, email: 3, migrasi: 2, vps: 1, 'tutor-domain': 3, 'tutor-website': 1 },
  mail: { hosting: 3, domain: 3, ai: 2, vps: 1, 'tutor-email': 3 },
  vps: { hosting: 2, email: 2, domain: 2, ai: 1 },
}
const URUTAN: SaranId[] = ['hosting', 'domain', 'email', 'ai', 'vps', 'migrasi', 'tutor-website', 'tutor-domain', 'tutor-email']

const ownedKind = (s: Service): Owned | null => (s.kind === 'web' ? 'web' : s.kind === 'domain' ? 'domain' : s.kind === 'mail' ? 'mail' : s.kind === 'vps' ? 'vps' : null)

/**
 * Saran layanan dan tutorial yang cocok dengan apa yang paling banyak dibeli, urut dari yang paling cocok.
 * Layanan yang belum dimiliki didahulukan; yang sudah dimiliki tetap muncul sebagai "tambah", di belakang.
 */
function hitung(services: Service[]): Own {
  const own: Own = { web: 0, domain: 0, mail: 0, vps: 0 }
  for (const s of services) { const k = ownedKind(s); if (k) own[k]++ }
  return own
}

/** Kalimat pembuka bagian rekomendasi, sesuai layanan yang paling banyak dimiliki. */
export function saranIntro(services: Service[]): string {
  const own = hitung(services)
  const total = own.web + own.domain + own.mail + own.vps
  if (total === 0) return 'Mulai dari yang paling dibutuhkan usahamu.'
  const [top] = (Object.keys(own) as Owned[]).sort((a, b) => own[b] - own[a])
  return {
    web: 'Karena kamu memakai hosting, ini yang biasanya dibutuhkan berikutnya.',
    domain: 'Karena kamu punya domain, ini langkah supaya domainmu terpakai maksimal.',
    mail: 'Karena kamu memakai email bisnis, ini yang cocok untuk melengkapinya.',
    vps: 'Karena kamu memakai VPS, ini yang cocok untuk menemani servermu.',
  }[top]
}

/**
 * Saran layanan dan tutorial yang cocok dengan apa yang paling banyak dibeli, urut dari yang paling cocok.
 * Layanan yang belum dimiliki didahulukan; yang sudah dimiliki tetap muncul sebagai "tambah", di belakang.
 * Judul dan penjelasannya disesuaikan dengan layanan yang sudah dimiliki.
 */
export function saranLayanan(services: Service[], limit = 8): Saran[] {
  const own = hitung(services)
  const domainTanpaHosting = own.domain > 0 && own.web === 0
  const skor = (id: SaranId) => {
    const c = KATALOG[id]
    let n = (Object.keys(own) as Owned[]).reduce((t, k) => t + own[k] * (AFFINITY[k][id] ?? 0), 0)
    if (id === 'hosting' && domainTanpaHosting) n += 20
    if (c.owns && own[c.owns] > 0) n -= 100
    return n
  }
  return URUTAN.map((id) => ({ id, n: skor(id) })).sort((a, b) => b.n - a.n || URUTAN.indexOf(a.id) - URUTAN.indexOf(b.id)).slice(0, limit).map(({ id }) => {
    const { owns, more, variasi, ...c } = KATALOG[id]
    const v = variasi?.(own)
    const judul = v?.title ?? (owns && own[owns] > 0 && more ? more : c.title)
    return { ...c, title: judul, body: v?.body ?? c.body }
  })
}
