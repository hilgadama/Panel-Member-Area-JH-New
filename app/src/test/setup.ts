import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  try { localStorage.clear(); sessionStorage.clear() } catch { /* ignore */ }
  document.documentElement.removeAttribute('data-theme')
})

window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
