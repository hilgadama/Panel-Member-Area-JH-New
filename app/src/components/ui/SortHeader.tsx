import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { cn } from './cn'

export type Sort<K extends string = string> = { key: K; dir: 'asc' | 'desc' }

/** Klik kolom yang sama membalik arah; kolom lain mulai dari menaik. */
export function nextSort<K extends string>(s: Sort<K> | null, key: K): Sort<K> {
  return s?.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
}

/** Judul kolom yang bisa diklik untuk mengurutkan. */
export function SortHeader<K extends string>({ label, k, sort, onSort, className }: { label: string; k: K; sort: Sort<K> | null; onSort: (k: K) => void; className?: string }) {
  const active = sort?.key === k
  const Icon = !active ? ChevronsUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <div role="columnheader" aria-sort={active && sort ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={className}>
      <button type="button" onClick={() => onSort(k)}
        className={cn('-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-xs border-0 bg-transparent px-1.5 py-1 text-caption-strong font-semibold transition-colors hover:bg-hover hover:text-ink motion-reduce:transition-none', active ? 'text-ink' : 'text-ink-muted')}>
        {label}<Icon size={13} aria-hidden="true" className={active ? 'text-brand-500' : 'opacity-60'} />
      </button>
    </div>
  )
}
