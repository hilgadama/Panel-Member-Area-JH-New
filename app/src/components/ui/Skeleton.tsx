import { useLocation } from 'react-router-dom'
import { cn } from './cn'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('rounded-sm bg-line motion-safe:animate-pulse', className)} />
}

type Bentuk = 'tabel' | 'form' | 'baris' | 'sakelar' | 'kartu' | 'detail' | 'tengah'

/** Bentuk tiap halaman menurut alamatnya; yang pertama cocok dipakai. Tanpa deskripsi = halaman yang judulnya berdiri sendiri. */
const BENTUK: [RegExp, Bentuk, { desc?: boolean; aksi?: boolean }?][] = [
  [/^\/undangan\//, 'sakelar', { desc: false }],
  [/^\/akun\/keamanan$/, 'sakelar', { desc: false }],
  [/^\/akun\/(keamanan\/sesi|aktivitas)/, 'baris', { desc: false }],
  [/^\/akun\/password$/, 'form', { desc: false }],
  [/^\/akun\/(hubungkan|pengumuman|pengaturan-notifikasi)/, 'baris'],
  [/^\/akun\/(tagihan\/penagihan|tagihan\/metode|afiliasi\/tautan)$/, 'form'],
  [/^\/akun$/, 'form'],
  [/^\/akun\/bagikan$/, 'tabel', { desc: false, aksi: true }],
  [/^\/akun\/tagihan\/[^/]+$/, 'detail'],
  [/^\/akun\/tagihan$/, 'tabel', { desc: false }],
  [/^\/akun\/afiliasi$/, 'kartu'],
  [/^\/(addon|vps\/produk|email\/beli|ai-builder\/beli)$/, 'kartu'],
  [/^\/(domain\/daftar|domain\/transfer)$/, 'tengah'],
  [/^\/(domain\/[^/]+\/(kontak|forwarding|transfer|perpanjang|nameserver))$/, 'form', { aksi: false }],
  [/^\/(domain\/[^/]+\/dns|email\/[^/]+(\/dns)?|domain|email|vps|ai-builder)$/, 'tabel', { aksi: true }],
  [/^\/email\/[^/]+\/pengaturan$/, 'form'],
  [/^\/vps\/[^/]+\/(snapshot|firewall|jaringan)$/, 'baris'],
  [/^\/vps\/[^/]+\/pengaturan$/, 'form'],
  [/^\/(domain|vps)\/[^/]+(\/konsol)?$/, 'detail'],
  [/^\/(hosting\/(migrasi|perpanjang)|(domain|email)\/early-renewal)$/, 'tabel'],
]

const kotak = 'rounded-xl border border-line bg-surface'
const Isian = () => <div className="flex flex-col gap-1.5"><Skeleton className="h-4 w-32" /><Skeleton className="h-10 rounded-pill" /></div>
const barisSkeleton = (jumlah: number, ekor: string) => Array.from({ length: jumlah }, (_, i) => (
  <div key={i} className="flex items-center gap-3 row-line px-5 py-4">
    <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-48 max-w-full" /><Skeleton className="h-3 w-32 max-w-full" /></div><Skeleton className={ekor} />
  </div>
))

function Isi({ bentuk, tab }: { bentuk: Bentuk; tab?: boolean }) {
  switch (bentuk) {
    case 'tabel':
      return <div className={kotak}>{tab && <div className="border-b border-line px-5 py-4"><Skeleton className="h-10 w-72 max-w-full rounded-pill" /></div>}<div className="flex gap-8 px-5 py-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-3 w-20" />)}</div>{barisSkeleton(4, 'h-8 w-24')}</div>
    case 'form':
      return <div className={cn(kotak, 'flex flex-col gap-4 p-5')}><Isian /><div className="grid gap-4 sm:grid-cols-2"><Isian /><Isian /></div><Isian /><Skeleton className="h-10 w-36" /></div>
    case 'baris':
      return <div className={kotak}>{barisSkeleton(4, 'h-5 w-20')}</div>
    case 'sakelar':
      return <div className={cn(kotak, 'flex items-center gap-4 p-5')}><Skeleton className="size-12 shrink-0 rounded-pill" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-5 w-56 max-w-full" /><Skeleton className="h-4 w-full" /></div><Skeleton className="h-5 w-9 rounded-pill" /></div>
    case 'kartu':
      return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className={cn(kotak, 'flex flex-col gap-3 p-6')}><Skeleton className="size-10" /><Skeleton className="h-5 w-32" /><Skeleton className="h-4" /><Skeleton className="h-10 w-28" /></div>)}</div>
    case 'detail':
      return <div className={cn(kotak, 'grid gap-x-8 gap-y-4 p-5 sm:grid-cols-2')}>{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="flex flex-col gap-1.5"><Skeleton className="h-3 w-24" /><Skeleton className="h-4 w-40 max-w-full" /></div>)}</div>
    case 'tengah':
      return <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 pt-6"><Skeleton className="h-10 w-64" /><Skeleton className="h-4 w-80 max-w-full" /><Skeleton className="h-14 w-full rounded-pill" /></div>
  }
}

/** Rangka halaman yang mengikuti susunan halaman yang sedang dimuat. */
export function PageSkeleton() {
  const path = useLocation().pathname.replace(/(.)\/$/, '$1')
  const [, bentuk, opsi] = BENTUK.find(([pola]) => pola.test(path)) ?? [/./, 'baris' as Bentuk]
  const judul = bentuk !== 'tengah' && !path.startsWith('/undangan/')
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" data-bentuk={bentuk} className="flex flex-col gap-6">
      {judul && (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-2"><Skeleton className="h-8 w-56 max-w-full" />{opsi?.desc !== false && <Skeleton className="h-4 w-80 max-w-full" />}</div>
          {opsi?.aksi && <Skeleton className="h-10 w-36" />}
        </div>
      )}
      <Isi bentuk={bentuk} tab={path === '/akun/bagikan'} />
    </div>
  )
}

/** Rangka halaman daftar sumber daya (database, FTP, backup, dan sejenisnya): judul dan deskripsi di kiri, tombol di kanan, lalu baris-baris daftar. */
export function ListSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-2"><Skeleton className="h-7 w-56 max-w-full" /><Skeleton className="h-4 w-80 max-w-full" /></div>
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="rounded-lg border border-line bg-surface">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 row-line px-5 py-4">
            <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-48 max-w-full" /><Skeleton className="h-3 w-32 max-w-full" /></div><Skeleton className="h-5 w-20" /><Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Rangka Ringkasan hosting: judul, kartu pemakaian, lalu kartu paket dan server berdampingan. */
export function HostingHeaderSkeleton() {
  return (
    <div role="status" aria-label="Memuat hosting" aria-busy="true" className="flex flex-col gap-4">
      <div className="mb-2 flex flex-col gap-2"><Skeleton className="h-7 w-64 max-w-full" /><Skeleton className="h-4 w-40" /></div>
      <Skeleton className="h-96 rounded-xl" />
      <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-96 rounded-xl" /><Skeleton className="h-96 rounded-xl" /></div>
    </div>
  )
}

/** Rangka halaman satu website: kartu ringkasan (ikon, nama, tombol, keterangan hosting) lalu satu kartu isi. */
export function SiteSkeleton() {
  return (
    <div role="status" aria-label="Memuat website" aria-busy="true" className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex items-center gap-4 p-5">
          <Skeleton className="size-12 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-6 w-64 max-w-full" /><Skeleton className="h-3 w-40 max-w-full" /></div>
          <Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-16" />
        </div>
        <div className="flex items-center gap-3 border-t border-line px-5 py-3"><Skeleton className="size-8 shrink-0" /><div className="flex flex-1 flex-col gap-1.5"><Skeleton className="h-3 w-40" /><Skeleton className="h-4 w-56 max-w-full" /></div><Skeleton className="h-4 w-24" /></div>
      </div>
      <div className="rounded-lg border border-line bg-surface">
        <div className="p-5"><Skeleton className="h-5 w-40" /></div>
        <div className="grid gap-x-8 gap-y-4 border-t border-line p-5 sm:grid-cols-2">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="flex flex-col gap-1.5"><Skeleton className="h-3 w-24" /><Skeleton className="h-4 w-40 max-w-full" /></div>)}</div>
      </div>
    </div>
  )
}
