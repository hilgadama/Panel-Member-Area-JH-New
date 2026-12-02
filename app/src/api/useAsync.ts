import { useEffect, useRef, useState, type DependencyList } from 'react'

export type AsyncState<T> = { data: T | undefined; loading: boolean; error: Error | undefined }

/**
 * Memuat data. `loading` true sampai data pertama datang (dipakai untuk skeleton).
 * `revalidateKey` yang berubah memuat ulang diam-diam tanpa memunculkan skeleton lagi.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList, revalidateKey?: unknown): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: undefined, loading: true, error: undefined })
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    let cancelled = false
    setState({ data: undefined, loading: true, error: undefined })
    fnRef.current().then(
      (data) => { if (!cancelled) setState({ data, loading: false, error: undefined }) },
      (error: Error) => { if (!cancelled) setState({ data: undefined, loading: false, error }) },
    )
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    let cancelled = false
    fnRef.current().then((data) => { if (!cancelled) setState((s) => ({ ...s, data, loading: false })) }, () => {})
    return () => { cancelled = true }
  }, [revalidateKey])

  return state
}
