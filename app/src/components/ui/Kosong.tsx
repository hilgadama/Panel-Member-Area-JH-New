import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

/** Tampilan saat daftar belum berisi apa pun: ikon, judul, satu kalimat, dan langkah berikutnya. */
export function Kosong({ icon: Ikon, judul, teks, aksi }: { icon: LucideIcon; judul: string; teks: string; aksi?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-pill bg-brand-50 text-brand-700"><Ikon size={26} aria-hidden="true" /></span>
      <div className="flex max-w-md flex-col gap-1"><h2 className="text-title font-semibold">{judul}</h2><p className="text-ink-muted text-pretty">{teks}</p></div>
      {aksi}
    </div>
  )
}
