import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, Info } from 'lucide-react'

type ToastItem = { id: number; message: string; tone: 'ok' | 'info' }
type Ctx = { show: (message: string, tone?: 'ok' | 'info') => void }
const ToastContext = createContext<Ctx | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)
  const show = useCallback((message: string, tone: 'ok' | 'info' = 'ok') => {
    const id = ++seq.current
    setItems((l) => [...l, { id, message, tone }])
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 3500)
  }, [])
  const value = useMemo(() => ({ show }), [show])
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6">
        {items.map((t) => (
          <div key={t.id} role="status" className="pointer-events-auto flex max-w-md items-center gap-2.5 rounded-md bg-ink px-4 py-3 font-semibold text-surface shadow-overlay">
            {t.tone === 'ok' ? <CheckCircle2 aria-hidden="true" size={18} className="shrink-0 text-online" /> : <Info aria-hidden="true" size={18} className="shrink-0" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): Ctx {
  const c = useContext(ToastContext)
  if (!c) throw new Error('useToast harus dipakai di dalam ToastProvider')
  return c
}
