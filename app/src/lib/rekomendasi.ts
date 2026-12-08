import type { Plan } from '../pages/planCards'

export type Goal = 'website' | 'toko' | 'email' | 'game' | 'vps' | 'windows'

/** Produk yang bisa dipilih di pertanyaan pertama. `sub` menyebut nama produk JH-nya. */
export const GOALS: { id: Goal; label: string; sub: string }[] = [
  { id: 'website', label: 'Website atau blog', sub: 'Hosting' },
  { id: 'toko', label: 'Toko online', sub: 'Hosting' },
  { id: 'email', label: 'Email bisnis', sub: 'Pakai domainmu' },
  { id: 'game', label: 'Server game', sub: 'Main bareng' },
  { id: 'vps', label: 'VPS', sub: 'Linux, akses root' },
  { id: 'windows', label: 'VPS Windows', sub: 'Remote Desktop' },
]

export type Answer = { id: string; label: string; hint?: string }
/** Pertanyaan kedua menyesuaikan produk: tiap produk diukur dengan cara yang dipahami pemakainya. */
export const FOLLOW_UP: Record<Goal, { question: string; answers: Answer[] }> = {
  website: { question: 'Seberapa ramai pengunjungnya?', answers: [
    { id: 'kecil', label: 'Baru mulai', hint: 'Di bawah 1.000 per bulan' },
    { id: 'besar', label: 'Sudah ramai', hint: 'Ribuan per bulan' },
  ] },
  toko: { question: 'Seberapa besar tokonya?', answers: [
    { id: 'kecil', label: 'Baru buka', hint: 'Puluhan produk' },
    { id: 'besar', label: 'Sudah jalan', hint: 'Ratusan produk, pesanan rutin' },
  ] },
  email: { question: 'Berapa orang di timmu?', answers: [
    { id: '0', label: 'Sampai 5 orang' }, { id: '1', label: '6 sampai 25 orang' }, { id: '2', label: 'Lebih dari 25 orang' },
  ] },
  game: { question: 'Berapa pemain yang main bareng?', answers: [
    { id: '0', label: 'Sampai 10 pemain' }, { id: '1', label: 'Sampai 40 pemain' }, { id: '2', label: 'Sampai 100 pemain' },
  ] },
  vps: { question: 'Siapa yang mengurus servernya?', answers: [
    { id: 'sendiri', label: 'Saya sendiri', hint: 'Akses root penuh' },
    { id: 'dikelola', label: 'Tim Jagoan', hint: 'Update dan keamanan diurus' },
  ] },
  windows: { question: 'Dipakai berapa orang?', answers: [
    { id: '0', label: '1 sampai 2 orang' }, { id: '1', label: '3 sampai 5 orang' }, { id: '2', label: 'Lebih dari 5 orang' },
  ] },
}

export type Catalog = { hosting: Plan[]; vps: { kvm: Plan[]; managed: Plan[]; windows: Plan[] }; email: Plan[]; game: Plan[] }
export type Rekomendasi = { product: string; plan: Plan; reason: string; to: string }

/** Paket yang disarankan dari dua jawaban. Katalog dikirim dari luar supaya harga tidak ganda. */
export function recommend(goal: Goal, answer: string, c: Catalog): Rekomendasi {
  const big = answer === 'besar'
  const tier = Number(answer) || 0
  switch (goal) {
    case 'website':
      return big
        ? { product: 'Hosting', plan: c.hosting[1], reason: 'Website tanpa batas dan backup harian, siap saat pengunjung bertambah.', to: '/pesan' }
        : { product: 'Hosting', plan: c.hosting[0], reason: 'Cukup untuk satu website dengan SSL gratis.', to: '/pesan' }
    case 'toko':
      return big
        ? { product: 'Hosting', plan: c.hosting[2], reason: 'Sumber daya lebih besar dan prioritas support saat toko ramai.', to: '/pesan' }
        : { product: 'Hosting', plan: c.hosting[1], reason: 'Ruang lega dan backup harian supaya data pesanan aman.', to: '/pesan' }
    case 'email':
      return { product: 'Email', plan: c.email[tier], reason: 'Alamat email memakai domain bisnismu, untuk seluruh tim.', to: '/email/beli' }
    case 'game':
      return { product: 'Server', plan: c.game[tier], reason: 'Server khusus game dengan latensi rendah dari Indonesia.', to: '/pesan/server-game' }
    case 'vps':
      return answer === 'dikelola'
        ? { product: 'VPS', plan: c.vps.managed[0], reason: 'Tim Jagoan mengurus update, keamanan, dan pemantauan.', to: '/vps/produk' }
        : { product: 'Cloud VPS', plan: c.vps.kvm[0], reason: 'Akses root penuh, kamu atur sendiri server dan aplikasinya.', to: '/vps/produk' }
    case 'windows':
      return { product: 'VPS', plan: c.vps.windows[tier], reason: 'Windows Server siap pakai, tinggal masuk lewat Remote Desktop.', to: '/vps/produk' }
  }
}
