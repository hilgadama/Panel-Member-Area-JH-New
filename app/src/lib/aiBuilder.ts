import type { Plan } from '../pages/planCards'

/** Satu paket AI Builder. Sudah termasuk hosting dan SSL, jadi tidak perlu beli hosting terpisah. */
export const AI_PLAN: Plan & { note: string; features: string[] } = {
  name: 'AI Builder', spec: 'Website jadi dari cerita usahamu', price: 59000,
  note: 'Ceritakan usahamu, AI menyusun halaman, teks, dan gambarnya. Tinggal kamu rapikan.',
  features: ['Draf website jadi dalam hitungan detik', 'Halaman tanpa batas', 'Toko online dan formulir pesanan', 'Tulis ulang konten dengan AI kapan saja', 'Pakai domain sendiri atau subdomain gratis', 'Hosting dan SSL sudah termasuk'],
}
