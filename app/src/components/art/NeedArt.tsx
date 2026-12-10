import type { ReactNode } from 'react'
import { cn } from '../ui/cn'

/* Ilustrasi kartu pilihan di Bantu pilihkan. Mengikuti aturan ilustrasi design system: potongan UI yang disederhanakan,
 * bidang `surface` dengan garis `line`, bar skeleton abu dan peach, satu titik fokus oranye. Tanpa gradien dan bayangan,
 * supaya tenang. Warna lewat token, jadi ikut tema gelap. */

export type NeedArtKind = 'website' | 'aplikasi' | 'email' | 'game'
export type JenisArtKind = 'toko' | 'perusahaan' | 'sekolah' | 'portofolio' | 'lain'

const panel = 'fill-surface stroke-line'
const bar = 'fill-line'
const peach = 'fill-brand-100'
const dot = 'fill-brand-500'

function Frame({ viewBox, children, className }: { viewBox: string; children: ReactNode; className?: string }) {
  return (
    <svg viewBox={viewBox} aria-hidden="true" focusable="false" className={cn('h-full w-full', className)} fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-4 84 C40 70 80 92 120 80 S200 70 244 84" className="stroke-brand-200" strokeDasharray="3 5" />
      {children}
    </svg>
  )
}

const NEED: Record<NeedArtKind, ReactNode> = {
  website: (
    <>
      <rect x="52" y="12" width="136" height="76" rx="8" className={panel} />
      <path d="M52 28h136" className="stroke-line" />
      <circle cx="63" cy="20" r="2.5" className={bar} /><circle cx="72" cy="20" r="2.5" className={bar} /><circle cx="81" cy="20" r="2.5" className={bar} />
      <rect x="62" y="36" width="70" height="22" rx="4" className={peach} />
      <rect x="62" y="64" width="30" height="16" rx="3" className={bar} /><rect x="98" y="64" width="30" height="16" rx="3" className={bar} />
      <rect x="142" y="36" width="36" height="6" rx="3" className={bar} /><rect x="142" y="48" width="28" height="6" rx="3" className={bar} />
      <rect x="142" y="64" width="36" height="16" rx="8" className={dot} stroke="none" />
    </>
  ),
  aplikasi: (
    <>
      <rect x="40" y="16" width="86" height="22" rx="6" className={panel} />
      <rect x="40" y="44" width="86" height="22" rx="6" className={panel} />
      <circle cx="54" cy="27" r="3.5" className={dot} stroke="none" /><rect x="64" y="25" width="40" height="4" rx="2" className={bar} />
      <circle cx="54" cy="55" r="3.5" className={bar} stroke="none" /><rect x="64" y="53" width="30" height="4" rx="2" className={bar} />
      <path d="M126 27h14a6 6 0 0 1 6 6v14" className="stroke-brand-200" strokeDasharray="3 4" />
      <rect x="120" y="42" width="84" height="46" rx="8" className={panel} />
      <path d="M120 54h84" className="stroke-line" />
      <rect x="130" y="62" width="30" height="18" rx="3" className={peach} /><rect x="166" y="62" width="30" height="18" rx="3" className={bar} />
      <circle cx="129" cy="48" r="2" className={bar} /><circle cx="136" cy="48" r="2" className={bar} />
    </>
  ),
  email: (
    <>
      <rect x="62" y="18" width="116" height="68" rx="8" className={panel} />
      <path d="m64 22 54 36 54-36" className="stroke-line" />
      <rect x="76" y="66" width="50" height="5" rx="2.5" className={bar} /><rect x="76" y="75" width="34" height="5" rx="2.5" className={bar} />
      <circle cx="170" cy="22" r="12" className={dot} stroke="none" />
      <path d="M166 22.5a4 4 0 1 1 4 4c-2 0-3-1.2-3-2.8v-1.3" className="stroke-surface" strokeWidth="1.6" />
    </>
  ),
  game: (
    <>
      <path d="M40 30h12v12H40zM56 18h12v12H56zM72 30h12v12H72z" className="stroke-brand-200" strokeDasharray="3 3" />
      <rect x="64" y="40" width="112" height="46" rx="23" className={panel} />
      <path d="M88 55v14M81 62h14" className="stroke-line" strokeWidth="3" />
      <circle cx="144" cy="56" r="5" className={dot} stroke="none" /><circle cx="156" cy="66" r="5" className={bar} stroke="none" />
      <rect x="112" y="54" width="16" height="5" rx="2.5" className={peach} />
    </>
  ),
}

const JENIS: Record<JenisArtKind, ReactNode> = {
  toko: (
    <>
      <rect x="40" y="22" width="40" height="42" rx="6" className={panel} />
      <path d="M50 30v-2a10 10 0 0 1 20 0v2" className="stroke-line" transform="translate(0 0)" />
      <rect x="48" y="44" width="24" height="5" rx="2.5" className={bar} />
      <rect x="86" y="30" width="42" height="34" rx="6" className={panel} />
      <rect x="93" y="37" width="28" height="12" rx="3" className={peach} /><rect x="93" y="54" width="14" height="5" rx="2.5" className={dot} stroke="none" />
    </>
  ),
  perusahaan: (
    <>
      <rect x="44" y="16" width="44" height="54" rx="5" className={panel} />
      <rect x="52" y="24" width="8" height="8" rx="1.5" className={peach} /><rect x="72" y="24" width="8" height="8" rx="1.5" className={bar} />
      <rect x="52" y="38" width="8" height="8" rx="1.5" className={bar} /><rect x="72" y="38" width="8" height="8" rx="1.5" className={peach} />
      <rect x="62" y="54" width="12" height="16" rx="2" className={dot} stroke="none" />
      <rect x="94" y="36" width="30" height="34" rx="5" className={panel} />
      <rect x="100" y="44" width="18" height="5" rx="2.5" className={bar} /><rect x="100" y="54" width="12" height="5" rx="2.5" className={bar} />
    </>
  ),
  sekolah: (
    <>
      <path d="M84 24c-10-6-24-6-34-2v38c10-4 24-4 34 2" className={panel} />
      <path d="M84 24c10-6 24-6 34-2v38c-10-4-24-4-34 2" className={panel} />
      <path d="M84 24v38" className="stroke-line" />
      <rect x="56" y="32" width="20" height="4" rx="2" className={bar} /><rect x="56" y="42" width="14" height="4" rx="2" className={bar} />
      <rect x="94" y="32" width="16" height="10" rx="2" className={peach} /><circle cx="102" cy="52" r="3.5" className={dot} stroke="none" />
    </>
  ),
  portofolio: (
    <>
      <rect x="42" y="18" width="40" height="30" rx="5" className={peach} stroke="none" />
      <rect x="88" y="18" width="38" height="30" rx="5" className={panel} />
      <rect x="42" y="54" width="26" height="16" rx="5" className={panel} />
      <rect x="74" y="54" width="52" height="16" rx="5" className={panel} />
      <circle cx="104" cy="30" r="4" className={dot} stroke="none" /><path d="m92 44 8-8 8 6 10-8" className="stroke-line" />
      <rect x="80" y="60" width="28" height="4" rx="2" className={bar} />
    </>
  ),
  lain: (
    <>
      <rect x="44" y="20" width="32" height="32" rx="7" className={panel} />
      <rect x="82" y="20" width="32" height="32" rx="7" className={peach} stroke="none" />
      <rect x="44" y="58" width="32" height="10" rx="5" className={bar} stroke="none" />
      <path d="M98 30v12M92 36h12" className="stroke-brand-500" strokeWidth="2" />
      <circle cx="60" cy="36" r="4.5" className={dot} stroke="none" />
    </>
  ),
}

/** Gambar utama kartu kebutuhan di Beranda. */
export function NeedArt({ kind, className }: { kind: NeedArtKind; className?: string }) {
  return <Frame viewBox="0 0 240 100" className={className}>{NEED[kind]}</Frame>
}

/** Gambar kecil di kartu pilihan jenis website. */
export function JenisArt({ kind, className }: { kind: JenisArtKind; className?: string }) {
  return <Frame viewBox="20 0 130 84" className={className}>{JENIS[kind]}</Frame>
}
