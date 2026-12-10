import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from './cn'

export type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type Size = 'sm' | 'md' | 'lg'

const base = 'inline-flex items-center justify-center gap-2 font-bold capitalize whitespace-nowrap border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none'
const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 rounded-xs text-caption-strong',
  md: 'h-10 px-4 rounded-sm text-button',
  lg: 'h-12 px-5 rounded-sm text-button-lg',
}
const variants: Record<Variant, string> = {
  primary: 'bg-brand-500 text-on-brand border-transparent shadow-raised hover:bg-brand-600',
  secondary: 'bg-surface text-ink border-line-2 shadow-item hover:bg-surface-subtle hover:border-line-strong',
  ghost: 'bg-transparent text-ink-secondary border-transparent hover:bg-hover hover:text-ink',
  danger: 'bg-critical text-on-critical border-transparent hover:brightness-90',
}
/** Tombol terang di atas kartu gelap (satu-satunya tempat secondary berlatar terang penuh). */
const onDarkClass = 'bg-on-card-dark text-card-dark border-transparent hover:brightness-90'

export const buttonClass = (variant: Variant = 'secondary', size: Size = 'md', full?: boolean, onDark?: boolean) =>
  cn(base, sizes[size], onDark ? onDarkClass : variants[variant], full && 'w-full')

type Common = { variant?: Variant; size?: Size; full?: boolean; onDark?: boolean; className?: string; children?: ReactNode }

export function Button({ variant = 'secondary', size, full, onDark, className, type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} data-variant={variant} data-on-dark={onDark ? 'true' : undefined} className={cn(buttonClass(variant, size, full, onDark), className)} {...rest} />
}

export function LinkButton({ variant = 'secondary', size, full, onDark, className, ...rest }: Common & LinkProps) {
  return <Link data-variant={variant} data-on-dark={onDark ? 'true' : undefined} className={cn(buttonClass(variant, size, full, onDark), className)} {...rest} />
}
