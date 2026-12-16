import { sortAttention } from '../api/derive'
import type { AttentionItem, Invoice, Ticket } from '../api/types'
import type { Tone } from '../components/ui/Badge'

/** Kabar pribadi soal layanan pelanggan. Tiap satu langsung menuju halaman terkaitnya. */
export type Notifikasi = { id: string; label: string; tone: Tone; judul: string; isi: string; to: string }

const JENIS: Record<AttentionItem['kind'], { label: string; tone: Tone }> = {
  'jatuh-tempo': { label: 'Masa aktif', tone: 'warn' },
  ditahan: { label: 'Email', tone: 'crit' },
  login: { label: 'Keamanan', tone: 'crit' },
  ssl: { label: 'SSL', tone: 'warn' },
  kuota: { label: 'Storage', tone: 'warn' },
  dokumen: { label: 'Domain', tone: 'info' },
}

export function buatNotifikasi(attention: AttentionItem[], invoices: Invoice[], tickets: Ticket[]): Notifikasi[] {
  const belum = invoices.filter((i) => i.status === 'belum-dibayar').length
  return [
    ...(belum > 0 ? [{ id: 'n-tagihan', label: 'Tagihan', tone: 'crit' as const, judul: `${belum} tagihan belum dibayar`, isi: 'Selesaikan pembayaran supaya layananmu tetap aktif. Kamu bisa membayar semuanya sekaligus.', to: '/akun/tagihan' }] : []),
    ...sortAttention(attention).map((a) => ({ id: a.id, ...JENIS[a.kind], judul: a.title, isi: a.detail, to: a.kind === 'jatuh-tempo' ? '/hosting/perpanjang' : a.href })),
    ...tickets.filter((t) => t.awaiting === 'pelanggan').map((t) => ({ id: t.id, label: 'Tiket', tone: 'info' as const, judul: t.subject, isi: `${t.note}. Buka tiket ${t.number} untuk membaca balasannya.`, to: '/tiket' })),
  ]
}
