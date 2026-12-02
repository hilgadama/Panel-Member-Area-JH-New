import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ThemeMode = 'light' | 'dark' | 'auto'
const KEY = 'jh-theme'

function read(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'dark' || v === 'auto' ? v : 'light'
  } catch {
    return 'light'
  }
}

function apply(mode: ThemeMode) {
  const el = document.documentElement
  if (mode === 'auto') el.removeAttribute('data-theme')
  else el.dataset.theme = mode
}

type Ctx = { mode: ThemeMode; setMode: (m: ThemeMode) => void; effective: 'light' | 'dark' }
const ThemeContext = createContext<Ctx | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(read)
  useEffect(() => apply(mode), [mode])
  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    apply(m)
    try { localStorage.setItem(KEY, m) } catch { /* mode privat: abaikan */ }
  }, [])
  const [sysDark, setSysDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return
    const on = () => setSysDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const effective = mode === 'auto' ? (sysDark ? 'dark' : 'light') : mode
  const value = useMemo(() => ({ mode, setMode, effective }), [mode, setMode, effective])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): Ctx {
  const c = useContext(ThemeContext)
  if (!c) throw new Error('useTheme harus dipakai di dalam ThemeProvider')
  return c
}
