import type { AttentionItem, Invoice, Service } from './types'

export function homeCondition(services: Service[], invoices: Invoice[]): 'baru' | 'aktif' {
  const hasLive = services.some((s) => s.status !== 'berakhir')
  const hasOpenInvoice = invoices.some((i) => i.status === 'belum-dibayar')
  return hasLive || hasOpenInvoice ? 'aktif' : 'baru'
}

const ORDER: AttentionItem['kind'][] = ['jatuh-tempo', 'ditahan', 'login', 'ssl', 'kuota', 'dokumen']
export function sortAttention(items: AttentionItem[]): AttentionItem[] {
  return [...items].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
}

/** Yang butuh aksi dulu, lalu jatuh tempo terdekat. */
export function sortServices(items: Service[]): Service[] {
  return [...items].sort((a, b) => {
    const aa = a.status !== 'aktif' ? 0 : 1, bb = b.status !== 'aktif' ? 0 : 1
    if (aa !== bb) return aa - bb
    return (a.until ?? '9999').localeCompare(b.until ?? '9999')
  })
}
