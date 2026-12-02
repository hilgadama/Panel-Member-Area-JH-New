import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { PanelApi, Scenario } from './PanelApi'
import { createMockApi } from './mockApi'

type Ctx = { api: PanelApi; scenario: Scenario; setScenario: (s: Scenario) => void; version: number }
const ApiContext = createContext<Ctx | null>(null)
const KEY = 'jh-skenario'

function initial(): Scenario {
  try {
    const q = new URLSearchParams(window.location.search).get('skenario')
    if (q === 'baru' || q === 'aktif') { sessionStorage.setItem(KEY, q); return q }
    const s = sessionStorage.getItem(KEY)
    if (s === 'baru' || s === 'aktif') return s
  } catch { /* abaikan */ }
  return 'aktif'
}

export function ApiProvider({ children, scenario: forced, delay, api: injected }: { children: ReactNode; scenario?: Scenario; delay?: number; api?: PanelApi }) {
  const [scenario, setScenarioState] = useState<Scenario>(forced ?? initial)
  const api = useMemo(() => injected ?? createMockApi(scenario, { delay }), [injected, scenario, delay])
  const [version, setVersion] = useState(0)
  useEffect(() => api.subscribe(() => setVersion((v) => v + 1)), [api])
  const setScenario = useCallback((s: Scenario) => {
    try { sessionStorage.setItem(KEY, s) } catch { /* abaikan */ }
    setScenarioState(s)
  }, [])
  const value = useMemo(() => ({ api, scenario, setScenario, version }), [api, scenario, setScenario, version])
  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>
}

export function useApiContext(): Ctx {
  const c = useContext(ApiContext)
  if (!c) throw new Error('useApi harus dipakai di dalam ApiProvider')
  return c
}
export const useApi = (): PanelApi => useApiContext().api
