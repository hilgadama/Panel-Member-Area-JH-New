import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dayOfYear, sapaanAktif, sapaanBaru } from '../lib/sapaan'
import { remaining } from '../lib/promo'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const baru = (opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route: '/', scenario: 'baru', ...opts })

describe('remaining', () => {
  it('menghitung hari dan jam sampai akhir hari berakhir', () => {
    const r = remaining('2026-12-31', Date.parse('2026-12-03T00:00:00'))
    expect(r).toMatchObject({ over: false, days: 28, clock: '23:59:59' })
    expect(remaining('2026-12-31', Date.parse('2027-01-01T00:00:00')).over).toBe(true)
  })
})

describe('Beranda baru: promo bergantian', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-12-03T00:00:00')) })
  afterEach(() => vi.useRealTimers())

  it('menampilkan promo pertama dengan hitung mundur dan satu tombol utama', async () => {
    baru()
    const promo = await screen.findByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })
    expect(promo).toHaveTextContent('Promo Desember 2026')
    expect(promo).not.toHaveTextContent('AKHIRTAHUN')
    expect(promo).toHaveTextContent('Diskon hingga 60%')
    expect(promo).toHaveTextContent('28 hari 23:59:59')
    expect(within(promo).getByRole('link', { name: /Lihat paket promo/ })).toHaveAttribute('data-variant', 'primary')
    expect(document.querySelectorAll('main [data-variant="primary"]')).toHaveLength(1)
  })
  it('tombol berikutnya, sebelumnya, dan titik berganti antar tiga promo', async () => {
    baru()
    await screen.findByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })
    expect(screen.getAllByRole('button', { name: /^Promo \d: / })).toHaveLength(3)
    await userEvent.click(screen.getByRole('button', { name: 'Promo berikutnya' }))
    const dom = screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' })
    expect(within(dom).getByRole('link', { name: 'Cari domain' })).toHaveAttribute('href', '/domain/daftar')
    await userEvent.click(screen.getByRole('button', { name: /^Promo 3: / }))
    expect(screen.getByRole('region', { name: 'Cloud VPS KVM, diskon bulan pertama' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Promo berikutnya' }))
    expect(screen.getByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Promo sebelumnya' }))
    expect(screen.getByRole('region', { name: 'Cloud VPS KVM, diskon bulan pertama' })).toBeInTheDocument()
  })
  it('promo bergantian sendiri dan berhenti saat kursor di atasnya', async () => {
    vi.useRealTimers()
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    baru()
    await screen.findByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })
    await act(async () => { vi.advanceTimersByTime(7100) })
    expect(screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' })).toBeInTheDocument()
    await userEvent.hover(screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' }))
    await act(async () => { vi.advanceTimersByTime(20000) })
    expect(screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' })).toBeInTheDocument()
  })
})

describe('Beranda baru: pencari paket', () => {
  const ready = async () => { baru(); await screen.findByRole('heading', { name: 'Belum yakin? Cari paket yang pas' }) }
  it('pilihan pertama berisi enam produk Jagoan Hosting', async () => {
    await ready()
    const g = screen.getByRole('radiogroup', { name: 'Kamu butuh apa?' })
    expect(within(g).getAllByRole('radio').map((r) => r.querySelector('.font-semibold')?.textContent)).toEqual(['Website atau blog', 'Toko online', 'Email bisnis', 'Server game', 'VPS', 'VPS Windows'])
    expect(screen.queryAllByRole('radiogroup')).toHaveLength(1)
  })
  it('pertanyaan kedua menyesuaikan produk, lalu muncul satu saran', async () => {
    await ready()
    await userEvent.click(screen.getByRole('radio', { name: /^Toko online/ }))
    expect(screen.getByRole('radiogroup', { name: 'Seberapa besar tokonya?' })).toBeInTheDocument()
    expect(screen.queryByText('Kami sarankan')).toBeNull()
    await userEvent.click(screen.getByRole('radio', { name: /^Baru buka/ }))
    expect(screen.getByRole('heading', { name: 'Hosting Superstar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Pilih paket ini/ })).toHaveAttribute('href', '/pesan')
  })
  it('server game menanyakan jumlah pemain; ganti produk mengosongkan jawaban', async () => {
    await ready()
    await userEvent.click(screen.getByRole('radio', { name: /^Server game/ }))
    await userEvent.click(screen.getByRole('radio', { name: 'Sampai 40 pemain' }))
    expect(screen.getByRole('heading', { name: 'Server Game M' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: /^VPS Windows/ }))
    expect(screen.queryByText('Kami sarankan')).toBeNull()
    await userEvent.click(screen.getByRole('radio', { name: '3 sampai 5 orang' }))
    expect(screen.getByRole('heading', { name: 'VPS Windows 2' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Pilih paket ini/ })).toHaveAttribute('href', '/vps/produk')
    await userEvent.click(screen.getByRole('button', { name: 'Ulangi' }))
    expect(screen.getByText(/Saran paket muncul di sini/)).toBeInTheDocument()
  })
  it('hanya ada satu tombol utama di halaman', async () => {
    await ready()
    await userEvent.click(screen.getByRole('radio', { name: /^Email bisnis/ }))
    await userEvent.click(screen.getByRole('radio', { name: 'Sampai 5 orang' }))
    expect(screen.getByRole('heading', { name: 'Email Starter' })).toBeInTheDocument()
    expect(document.querySelectorAll('main [data-variant="primary"]')).toHaveLength(1)
  })
  it('tombol Coba AI Builder memakai garis tepi bergradasi', async () => {
    await ready()
    expect(screen.getByRole('link', { name: 'Coba AI Builder' })).toHaveClass('ai-border')
  })
})

describe('Sapaan harian', () => {
  const d = (s: string) => new Date(`${s}T09:00:00`)
  it('berganti tiap hari dan tetap sama sepanjang hari yang sama', () => {
    expect(sapaanBaru(d('2026-12-03'), 'Dorothy')).toEqual(sapaanBaru(new Date('2026-12-03T21:00:00'), 'Dorothy'))
    const week = Array.from({ length: 7 }, (_, k) => sapaanBaru(d(`2026-12-${String(3 + k).padStart(2, '0')}`), 'Dorothy').judul)
    expect(new Set(week).size).toBe(7)
    expect(dayOfYear(d('2026-12-04'))).toBe(dayOfYear(d('2026-12-03')) + 1)
  })
  it('memakai nama pelanggan dan tanpa ajakan membeli', () => {
    for (let k = 1; k <= 7; k++) {
      const s = sapaanBaru(d(`2026-12-0${k}`), 'Dorothy')
      expect(s.judul).toContain('Dorothy')
      expect(s.sub).not.toMatch(/diskon|promo|beli sekarang/i)
    }
    expect(sapaanAktif(d('2026-12-03'), 'Dorothy', 2).sub).toMatch(/2 hal/)
    expect(sapaanAktif(d('2026-12-03'), 'Dorothy', 0).sub).toMatch(/aman/)
  })
})
