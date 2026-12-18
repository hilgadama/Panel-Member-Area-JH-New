import type { CSSProperties, ReactNode } from 'react'
import { cn } from './cn'
import { SortHeader, type Sort } from './SortHeader'

export type Col<T> = { header: string; width?: string; primary?: boolean; cell: (row: T) => ReactNode; className?: string; /** Diisi kalau kolom bisa diurutkan; urutannya diatur pemakai lewat `sort` dan `onSort`. */ sortKey?: string }

/** Tabel di layar lebar; di HP tiap baris menjadi kartu dengan label di samping nilai. */
export function DataList<T extends { id: string }>({ rows, columns, actions, label, actionsWidth = '13rem', polos, sort, onSort, kosong }: { /** Tanpa bingkai sendiri, untuk ditaruh di dalam kartu. */ polos?: boolean; sort?: Sort | null; onSort?: (key: string) => void; /** Pesan saat tidak ada baris. */ kosong?: ReactNode; rows: T[]; columns: Col<T>[]; actions?: (row: T) => ReactNode; label: string; actionsWidth?: string }) {
  // Lebar kolom aksi tetap supaya semua baris memakai kolom yang sama (tiap baris adalah grid sendiri).
  const vars = { '--cols': '' } as CSSProperties & Record<string, string>
  const template = columns.map((c) => c.width ?? 'minmax(0,1fr)').join(' ') + (actions ? ` ${actionsWidth}` : '')
  vars['--cols'] = template
  return (
    <div role="table" aria-label={label} className={polos ? '@container' : '@container overflow-hidden rounded-xl border border-line bg-surface'}>
      <div role="row" style={vars} className="hidden gap-4 border-b border-line px-5 pb-2.5 pt-3.5 text-caption-strong font-semibold capitalize text-ink-muted @2xl:grid @2xl:[grid-template-columns:var(--cols)]">
        {columns.map((c) => c.sortKey && onSort
          ? <SortHeader key={c.header} label={c.header} k={c.sortKey} sort={sort ?? null} onSort={onSort} />
          : <div key={c.header} role="columnheader">{c.header}</div>)}
        {actions && <div role="columnheader" className="sr-only">Aksi</div>}
      </div>
      {rows.length === 0 && kosong && <p className="px-5 py-10 text-center text-ink-muted">{kosong}</p>}
      {rows.map((r) => (
        <div key={r.id} role="row" style={vars} className="grid grid-cols-1 gap-x-4 gap-y-1.5 row-line px-4 py-3.5 @2xl:items-center @2xl:px-5 @2xl:[grid-template-columns:var(--cols)]">
          {columns.map((c) => (
            <div key={c.header} role="cell" className={cn('flex min-w-0 items-center justify-between gap-3 @2xl:block', c.primary && '@max-2xl:flex-col @max-2xl:items-start @max-2xl:justify-start', c.className)}>
              {!c.primary && <span className="text-caption text-ink-muted @2xl:hidden">{c.header}</span>}
              <div className={cn('min-w-0', c.primary && 'font-semibold')}>{c.cell(r)}</div>
            </div>
          ))}
          {actions && <div role="cell" className="flex justify-end gap-1.5 @max-2xl:mt-1.5">{actions(r)}</div>}
        </div>
      ))}
    </div>
  )
}
