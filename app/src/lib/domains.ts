export const EXTENSIONS: { ext: string; priceYear: number }[] = [
  { ext: '.com', priceYear: 165000 }, { ext: '.id', priceYear: 235000 }, { ext: '.co.id', priceYear: 330000 }, { ext: '.net', priceYear: 185000 }, { ext: '.my.id', priceYear: 25000 },
]
const TAKEN = new Set(['google.com', 'google.id', 'google.co.id', 'facebook.com', 'facebook.id', 'jagoanhosting.com', 'jagoanhosting.id', 'tokopedia.com', 'tokopedia.co.id'])

export const cleanDomainName = (v: string) => v.trim().toLowerCase().replace(/\s+/g, '').replace(/\..*$/, '')

export type DomainOffer = { name: string; priceYear: number; free: boolean }
export function searchDomains(query: string): DomainOffer[] {
  const n = cleanDomainName(query)
  if (!n) return []
  return EXTENSIONS.map((e) => ({ name: `${n}${e.ext}`, priceYear: e.priceYear, free: !TAKEN.has(`${n}${e.ext}`) }))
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
