import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from './cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const base = 'inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none'
const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 rounded-xs text-button',
  md: 'h-10 px-4 rounded-sm text-button',
  lg: 'h-12 px-5 rounded-sm text-button-lg',
}
const variants: Record<Variant, string> = {
  primary: 'bg-brand-500 text-on-brand border-transparent shadow-raised hover:bg-brand-600',
  secondary: 'bg-surface text-ink border-line-2 shadow-item hover:bg-surface-subtle hover:border-line-strong',
  ghost: 'bg-transparent text-ink-secondary border-transparent hover:bg-hover hover:text-ink',
  danger: 'bg-critical text-on-critical border-transparent hover:opacity-90',
}
export const buttonClass = (variant: Variant = 'secondary', size: Size = 'md', full?: boolean) =>
  cn(base, sizes[size], variants[variant], full && 'w-full')

type Common = { variant?: Variant; size?: Size; full?: boolean; className?: string; children?: ReactNode }

export function Button({ variant, size, full, className, type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cn(buttonClass(variant, size, full), className)} {...rest} />
}

export function LinkButton({ variant, size, full, className, ...rest }: Common & LinkProps) {
  return <Link className={cn(buttonClass(variant, size, full), className)} {...rest} />
}
