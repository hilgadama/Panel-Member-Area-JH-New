import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { AlertTriangle, ChevronDown } from 'lucide-react'
import { cn } from './cn'

export function Field({ id, label, optional, error, hint, children, className }: { id: string; label: string; optional?: boolean; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-label font-semibold">
        {label}
        {optional && <span className="ml-1 font-medium text-ink-muted">(opsional)</span>}
      </label>
      {children}
      {error ? (
        <span role="alert" className="flex items-start gap-1.5 text-caption-strong font-semibold text-critical">
          <AlertTriangle aria-hidden="true" size={14} className="mt-px shrink-0" />{error}
        </span>
      ) : hint ? <span className="text-caption text-ink-muted">{hint}</span> : null}
    </div>
  )
}

const control = 'h-10 w-full rounded-sm border bg-surface px-3.5 text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-50 max-md:h-12 max-md:text-input-mobile'

export function TextInput({ invalid, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input aria-invalid={invalid || undefined} className={cn(control, invalid ? 'border-critical' : 'border-line-strong', className)} {...rest} />
}

export function TextArea({ invalid, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea aria-invalid={invalid || undefined} className={cn(control, 'h-auto min-h-24 py-2.5', invalid ? 'border-critical' : 'border-line-strong', className)} {...rest} />
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(control, 'cursor-pointer appearance-none pr-9 border-line-strong', className)} {...rest}>{children}</select>
      <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" />
    </div>
  )
}
