import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { IconButton } from './IconButton'
import { Select } from './Field'

export const PAGE_SIZES = [5, 10, 20, 50]

/** Kontrol halaman: ukuran halaman dan rentang di kiri, navigasi halaman di kanan. */
export function Pagination({ total, page, pageSize, onPage, onPageSize, id, sizes = PAGE_SIZES }: { sizes?: number[]; total: number; page: number; pageSize: number; onPage: (p: number) => void; onPageSize: (n: number) => void; id: string }) {
  if (total <= sizes[0]) return null
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-2 text-ink-secondary">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label htmlFor={`${id}-size`} className="flex items-center gap-2">
          <span>Ukuran halaman</span>
          <Select id={`${id}-size`} className="!h-9 !w-auto !rounded-pill" value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))}>
            {sizes.map((n) => <option key={n} value={n}>{n}</option>)}
          </Select>
        </label>
        <span className="tabular-nums">{from} ke {to} dari {total}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <IconButton label="Halaman pertama" icon={ChevronsLeft} size="sm" disabled={page <= 1} onClick={() => onPage(1)} />
        <IconButton label="Halaman sebelumnya" icon={ChevronLeft} size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} />
        <span className="px-2 tabular-nums">Halaman {page} dari {pages}</span>
        <IconButton label="Halaman berikutnya" icon={ChevronRight} size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)} />
        <IconButton label="Halaman terakhir" icon={ChevronsRight} size="sm" disabled={page >= pages} onClick={() => onPage(pages)} />
      </div>
    </div>
  )
}
