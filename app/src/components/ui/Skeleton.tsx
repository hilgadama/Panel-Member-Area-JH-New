import { cn } from './cn'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('rounded-sm bg-line motion-safe:animate-pulse', className)} />
}

/** Rangka halaman umum: judul, deret kartu ringkas, dan daftar baris. */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2"><Skeleton className="h-7 w-64 max-w-full" /><Skeleton className="h-4 w-96 max-w-full" /></div>
      <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>
      <div className="rounded-lg border border-line bg-surface">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 row-line px-5 py-4">
            <Skeleton className="size-8 shrink-0" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-48 max-w-full" /><Skeleton className="h-3 w-32 max-w-full" /></div><Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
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
