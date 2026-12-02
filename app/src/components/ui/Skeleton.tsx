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
      <div className="rounded-lg border border-line">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 border-t border-line px-5 py-4 first:border-t-0">
            <Skeleton className="size-8 shrink-0" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-48 max-w-full" /><Skeleton className="h-3 w-32 max-w-full" /></div><Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  )
}
