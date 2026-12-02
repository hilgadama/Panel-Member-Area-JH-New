import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ThemeProvider, useTheme } from './ThemeProvider'

function Probe() {
  const { mode, setMode, effective } = useTheme()
  return (
    <div>
      <span data-testid="mode">{mode}</span>
      <span data-testid="eff">{effective}</span>
      <button onClick={() => setMode('dark')}>gelap</button>
      <button onClick={() => setMode('light')}>terang</button>
      <button onClick={() => setMode('auto')}>auto</button>
    </div>
  )
}
const click = (name: string) => act(() => screen.getByText(name).click())

describe('ThemeProvider', () => {
  it('default-nya Terang saat belum ada pilihan tersimpan', () => {
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('mode')).toHaveTextContent('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('pilihan Auto yang tersimpan tetap dihormati', () => {
    localStorage.setItem('jh-theme', 'auto')
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('mode')).toHaveTextContent('auto')
    expect(document.documentElement).not.toHaveAttribute('data-theme')
  })

  it('memasang data-theme untuk gelap dan terang, dan melepasnya untuk auto', () => {
    render(<ThemeProvider><Probe /></ThemeProvider>)
    click('gelap')
    expect(document.documentElement.dataset.theme).toBe('dark')
    click('terang')
    expect(document.documentElement.dataset.theme).toBe('light')
    click('auto')
    expect(document.documentElement).not.toHaveAttribute('data-theme')
  })

  it('menyimpan pilihan dan membacanya lagi saat dimuat', () => {
    const first = render(<ThemeProvider><Probe /></ThemeProvider>)
    click('gelap')
    first.unmount()
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('mode')).toHaveTextContent('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('tetap jalan saat localStorage melempar error (mode privat)', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('mode')).toHaveTextContent('light')
    click('gelap')
    expect(document.documentElement.dataset.theme).toBe('dark')
    get.mockRestore(); set.mockRestore()
  })

  it('effective mengikuti pilihan, dan untuk auto mengikuti preferensi sistem', () => {
    const mm = vi.fn().mockReturnValue({ matches: true, addEventListener: () => {}, removeEventListener: () => {} })
    vi.stubGlobal('matchMedia', mm)
    render(<ThemeProvider><Probe /></ThemeProvider>)
    expect(screen.getByTestId('eff')).toHaveTextContent('light')
    click('auto')
    expect(screen.getByTestId('eff')).toHaveTextContent('dark')
    click('terang')
    expect(screen.getByTestId('eff')).toHaveTextContent('light')
    vi.unstubAllGlobals()
  })
})
