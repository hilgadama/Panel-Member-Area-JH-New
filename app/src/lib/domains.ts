export const EXTENSIONS: { ext: string; priceYear: number }[] = [
  { ext: '.com', priceYear: 165000 }, { ext: '.id', priceYear: 235000 }, { ext: '.co.id', priceYear: 330000 }, { ext: '.net', priceYear: 185000 }, { ext: '.my.id', priceYear: 25000 }, { ext: '.web.id', priceYear: 45000 }, { ext: '.sch.id', priceYear: 55000 },
]

/** Pilihan yang disorot di halaman Cari domain: harga dan cocoknya untuk apa. */
export const FEATURED: Record<string, { label: string; text: string }> = {
  '.my.id': { label: 'Termurah', text: 'Mulai dari harga paling ringan, pas untuk nama pribadi atau usaha kecil.' },
  '.sch.id': { label: 'Website sekolah', text: 'Khusus lembaga pendidikan.' },
  '.web.id': { label: 'Portofolio dan blog', text: 'Tampil rapi untuk karya dan tulisanmu.' },
  '.com': { label: 'Bisnis', text: 'Paling dikenal orang, cocok untuk merek jangka panjang.' },
}
const TAKEN = new Set(['google.com', 'google.id', 'google.co.id', 'facebook.com', 'facebook.id', 'jagoanhosting.com', 'jagoanhosting.id', 'tokopedia.com', 'tokopedia.co.id'])

export const cleanDomainName = (v: string) => v.trim().toLowerCase().replace(/\s+/g, '').replace(/\..*$/, '')

export type DomainOffer = { name: string; priceYear: number; free: boolean }
export function searchDomains(query: string, prefer?: string): DomainOffer[] {
  const n = cleanDomainName(query)
  if (!n) return []
  const order = prefer ? [...EXTENSIONS].sort((a, b) => Number(b.ext === prefer) - Number(a.ext === prefer)) : EXTENSIONS
  return order.map((e) => ({ name: `${n}${e.ext}`, priceYear: e.priceYear, free: !TAKEN.has(`${n}${e.ext}`) }))
}

export type TransferCheck = { label: string; ok: boolean; fix?: string }
/** Simulasi: nama yang memuat "terkunci" dianggap masih terkunci di registrar lama. */
export function checkTransfer(name: string): { eligible: boolean; checks: TransferCheck[]; fee: number } {
  const locked = name.toLowerCase().includes('terkunci')
  const ext = EXTENSIONS.find((e) => name.toLowerCase().endsWith(e.ext))
  const checks: TransferCheck[] = [
    { label: 'Domain terdaftar lebih dari 60 hari', ok: true },
    { label: locked ? 'Domain masih terkunci' : 'Kunci domain sudah dibuka', ok: !locked, fix: 'Buka kunci domain (domain lock) di panel registrar lama, lalu cek lagi.' },
    { label: 'Kode transfer (EPP) diisi', ok: true },
  ]
  return { eligible: checks.every((c) => c.ok), checks, fee: ext?.priceYear ?? 165000 }
}
