import type { HTMLAttributes } from 'react'
import { cn } from './cn'

export function Card({ className, ...rest }: HTMLAttributes<HTMLElement> & { as?: never }) {
  return <section className={cn('min-w-0 rounded-xl border border-line', 'bg-surface', className)} {...rest} />
}

/** Kartu aksen gelap. Satu per halaman; tombol di dalamnya memakai `onDark`. */
export function DarkCard({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <section className={cn('min-w-0 rounded-xl bg-card-dark grad-dark text-on-card-dark', className)} {...rest} />
}
export function CardHeader({ title, id, action, description }: { title: string; id?: string; action?: React.ReactNode; description?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <div className="min-w-0">
        <h2 id={id} className="text-title font-semibold">{title}</h2>
        {description && <p className="text-caption text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
