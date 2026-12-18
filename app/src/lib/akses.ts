import { useSyncExternalStore } from 'react'

export type Peran = 'admin' | 'pengelola'
export type Akses = { id: string; email: string; peran: Peran; layanan: 'semua' | string[]; status: 'aktif' | 'menunggu' | 'ditolak'; pemilik?: string
  /** Penerima undangan boleh belum terdaftar; dia daftar dulu sebelum menerima. */ punyaAkun?: boolean }
/** Akses yang aku minta ke akun orang lain; layanannya ditentukan pemilik saat menyetujui. */
export type Permintaan = { id: string; email: string; peran: Peran; layanan?: 'semua' | string[]; status: 'menunggu' | 'disetujui' }
type State = { diberi: Akses[]; diterima: string[]; diminta: Permintaan[]; mengelola: string | null }

export const PERAN: Record<Peran, { label: string; hint: string; bisa: string[]; tidak: string[] }> = {
  admin: {
    label: 'Admin', hint: 'Bisa mengurus layanan, melihat tagihan, dan membayar.',
    bisa: ['Mengurus layanan', 'Melihat dan membayar tagihan', 'Membeli dan memperpanjang layanan'],
    tidak: ['Profil, password, dan 2FA pemilik', 'Membagikan akses ke orang lain'],
  },
  pengelola: {
    label: 'Pengelola', hint: 'Bisa mengurus layanan saja. Tagihan dan pembayaran tetap di tanganmu.',
    bisa: ['Mengurus layanan'],
    tidak: ['Tagihan dan pembayaran', 'Beli dan perpanjang layanan', 'Profil, password, dan 2FA pemilik', 'Membagikan akses ke orang lain'],
  },
}

const AWAL: State = {
  diberi: [
    { id: 'u1', email: 'andi@tokobatiksekar.com', peran: 'pengelola', layanan: ['s1', 's7'], status: 'aktif', punyaAkun: true },
    { id: 'u2', email: 'sari@tokobatiksekar.com', peran: 'admin', layanan: 'semua', status: 'menunggu' },
  ],
  diterima: [],
  diminta: [
    { id: 'm1', email: 'rina@warungrina.com', peran: 'admin', layanan: 'semua', status: 'disetujui' },
    { id: 'm2', email: 'budi@rumahkopi.com', peran: 'pengelola', status: 'menunggu' },
  ],
  mengelola: null,
}

/** Data contoh disimpan selama tab browser terbuka, supaya alur undangan bisa dicoba dari awal sampai akhir. */
const KUNCI = 'jh-akses-5'
const pendengar = new Set<() => void>()
let mentah: string | null | undefined
let isi: State = AWAL
function baca(): State {
  const raw = sessionStorage.getItem(KUNCI)
  if (raw !== mentah) { mentah = raw; isi = raw ? (JSON.parse(raw) as State) : AWAL }
  return isi
}
export function setAkses(ubah: (s: State) => Partial<State>) {
  const s = baca()
  sessionStorage.setItem(KUNCI, JSON.stringify({ ...s, ...ubah(s) }))
  pendengar.forEach((f) => f())
}
export function useAkses(): State {
  return useSyncExternalStore((f) => { pendengar.add(f); return () => { pendengar.delete(f) } }, baca)
}
/** Akses yang sedang dipakai untuk mengelola akun; `undefined` berarti di akun sendiri. */
export function useMengelola(): Akses | undefined {
  const s = useAkses()
  const diminta = s.diminta.find((m) => m.id === s.mengelola && m.status === 'disetujui')
  if (diminta) return { id: diminta.id, email: '', pemilik: diminta.email, peran: diminta.peran, layanan: diminta.layanan ?? 'semua', status: 'aktif' }
  return s.diberi.find((a) => a.id === s.mengelola && a.status !== 'ditolak')
}

const HANYA_PEMILIK = /^\/(akun(\/(kontak|hubungkan|bagikan|keamanan|password|aktivitas|notifikasi|pengaturan-notifikasi|afiliasi)(\/|$)|\/?$)|integrasi|profil)/
const PERLU_BAYAR = /^\/(akun\/tagihan|tagihan|addon|hosting\/(beli|perpanjang)|domain\/(daftar|transfer|early-renewal)|domain\/[^/]+\/perpanjang|email\/(beli|early-renewal)|vps\/produk|ai-builder\/beli)(\/|$)/
export const bolehBuka = (path: string, peran: Peran) => !HANYA_PEMILIK.test(path) && (peran === 'admin' || !PERLU_BAYAR.test(path))

/** Dua huruf untuk lingkaran avatar, dari nama atau alamat email. */
export const inisial = (nama: string) => (nama.includes('@') ? nama.slice(0, 2) : nama.split(' ').map((p) => p[0]).slice(0, 2).join('')).toUpperCase()
