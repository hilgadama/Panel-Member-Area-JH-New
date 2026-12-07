const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function formatRupiah(n: number): string {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID')
}

/** `2026-12-18` → `18 Des 2026` */
export function formatTanggal(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${d} ${BULAN[m - 1]} ${y}`
}

export function greeting(d: Date): 'Selamat pagi' | 'Selamat siang' | 'Selamat sore' | 'Selamat malam' {
  const h = d.getHours()
  if (h < 11) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 18) return 'Selamat sore'
  return 'Selamat malam'
}

/** Selisih hari kalender dari `today` ke `iso` (negatif bila sudah lewat). */
export function selisihHari(iso: string, today: string): number {
  const t = (x: string) => { const [y, m, d] = x.slice(0, 10).split('-').map(Number); return Date.UTC(y, m - 1, d) }
  return Math.round((t(iso) - t(today)) / 86400000)
}

/** Teks sisa masa aktif yang tetap positif: "Masa aktif tersisa: 15 hari". */
export function sisaAktif(iso: string | null, today: string): string {
  if (!iso) return '-'
  const n = selisihHari(iso, today)
  if (n > 0) return `Masa aktif tersisa: ${n} hari`
  if (n === 0) return 'Masa aktif berakhir hari ini'
  return `Masa aktif habis ${-n} hari lalu`
}
