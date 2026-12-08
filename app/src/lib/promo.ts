import { useEffect, useState } from 'react'

/** Data contoh promo Beranda. Nanti diambil dari server; sementara tetap di sini supaya mudah diganti. */
export type Promo = {
  id: string; badge: string; title: string
  /** Tawaran utama, tampil sebagai stiker di atas gambar. */
  offerLabel: string; big: string; unit: string
  /** Gambar vektor banner. */
  art: 'hosting' | 'domain' | 'vps'
  /** Tanggal ISO; promo berlaku sampai akhir hari itu. */
  ends: string; cta: string; to: string
  /** Tema warna banner; tiap promo punya suasana sendiri. */
  theme: 'sunrise' | 'ocean' | 'forest'
}

export const PROMOS: Promo[] = [
  { id: 'hosting', badge: 'Promo Desember 2026', title: 'Akhir tahun, saatnya onlinekan bisnismu', offerLabel: 'Diskon hingga', big: '60', unit: '%', art: 'hosting', ends: '2026-12-31', cta: 'Lihat paket promo', to: '/pesan', theme: 'sunrise' },
  { id: 'domain', badge: 'Promo domain', title: 'Domain .id cuma Rp 15.000', offerLabel: 'Mulai dari', big: '15rb', unit: '', art: 'domain', ends: '2026-12-20', cta: 'Cari domain', to: '/domain/daftar', theme: 'ocean' },
  { id: 'vps', badge: 'Baru: Cloud VPS', title: 'Cloud VPS KVM, diskon bulan pertama', offerLabel: 'Diskon', big: '30', unit: '%', art: 'vps', ends: '2026-12-15', cta: 'Lihat produk VPS', to: '/vps/produk', theme: 'forest' },
]

const DAY = 86_400_000
/** Sisa waktu sampai akhir hari `ends`. */
export function remaining(ends: string, nowMs: number) {
  const total = Math.max(0, Date.parse(`${ends}T23:59:59`) - nowMs)
  const days = Math.floor(total / DAY)
  const pad = (n: number) => String(n).padStart(2, '0')
  const rest = total - days * DAY
  return { over: total === 0, days, clock: `${pad(Math.floor(rest / 3_600_000))}:${pad(Math.floor((rest % 3_600_000) / 60_000))}:${pad(Math.floor((rest % 60_000) / 1000))}` }
}

/** Waktu sekarang (ms) yang diperbarui tiap detik. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}
