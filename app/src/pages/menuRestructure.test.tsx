import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })
const main = () => within(screen.getByRole('main'))
const accordions = (expanded: boolean) => main().getAllByRole('button', { expanded }).filter((b) => b.hasAttribute('aria-controls'))

describe('Website', () => {
  it('menu utama menampilkan hosting; hosting pertama terbuka, lainnya bisa dibuka seperti accordion', async () => {
    app('/hosting')
    expect(await screen.findByRole('heading', { name: 'Website dan Aplikasi' })).toBeInTheDocument()
    await main().findAllByRole('button', { expanded: true })
    const buttons = accordions(true)
    expect(buttons).toHaveLength(1)
    const closed = accordions(false)
    expect(closed.length).toBeGreaterThan(0)
    await userEvent.click(closed[0])
    expect(accordions(true)).toHaveLength(2)
    await userEvent.click(buttons[0])
    expect(accordions(true)).toHaveLength(1)
  })
  it('akun baru melihat kartu harga hosting', async () => {
    app('/hosting', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Pilih Paket Hosting untuk Mulai Membuat Website' })).toBeInTheDocument()
    expect(screen.getAllByRole('region').filter((r) => /^paket-/.test(r.getAttribute('aria-labelledby') ?? '')).map((r) => r.querySelector('h3')?.textContent)).toEqual(['Icon', 'Superstar', 'Legend'])
    expect(screen.getByRole('link', { name: /Beli paket Icon/ })).toHaveAttribute('href', '/pesan?paket=icon&lokasi=id')
    expect(screen.getByText('Paling banyak dipilih')).toBeInTheDocument()
    expect(document.querySelectorAll('main [data-variant="primary"]')).toHaveLength(1)
    expect(screen.getByRole('link', { name: /Beli paket Superstar/ })).toHaveAttribute('data-variant', 'primary')
  })
  it('lokasi server ikut ke tautan beli, dan ada tabel detail fitur', async () => {
    app('/hosting', { scenario: 'baru' })
    await screen.findByRole('heading', { name: 'Pilih Paket Hosting untuk Mulai Membuat Website' })
    await userEvent.selectOptions(screen.getByLabelText('Lokasi server paket Legend'), 'sg')
    expect(screen.getByRole('link', { name: /Beli paket Legend/ })).toHaveAttribute('href', '/pesan?paket=legend&lokasi=sg')
    expect(screen.getByRole('heading', { name: 'Detail fitur semua paket' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Elementor Pro' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Apa itu Inode?' })).toHaveLength(3)
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Pilih Paket Hosting untuk Mulai Membuat Website'])
    expect(screen.queryByText(/Lihat detail spesifikasi/)).toBeNull()
  })
  it('jenis yang tidak dikenal menampilkan halaman tidak ditemukan', async () => {
    app('/website/tidak-ada')
    expect(await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument()
  })
})

describe('Domain', () => {
  it('menu utama menampilkan satu tabel Domain (eksternal ditandai), tanpa harga dan tanpa toggle otomatis', async () => {
    app('/domain')
    const tabel = await screen.findByRole('table', { name: 'Domain' })
    expect(tabel).toHaveTextContent('tokobatiksekar.com')
    expect(tabel).toHaveTextContent('tokoku.net')
    expect(tabel).toHaveTextContent('Eksternal')
    expect(screen.queryByRole('table', { name: 'Domain Eksternal' })).toBeNull()
    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.queryByText(/\/thn/)).toBeNull()
  })
  it('/domain/dns tidak ada lagi, diarahkan ke daftar domain', async () => {
    app('/domain/dns')
    expect(await screen.findByRole('table', { name: 'Domain' })).toBeInTheDocument()
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/domain$/)
  })
})

describe('VPS dan Email tanpa layanan', () => {
  it('VPS menampilkan kartu harga tiap jenis', async () => {
    app('/vps', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Belum ada server' })).toBeInTheDocument()
    for (const n of ['Cloud VPS KVM', 'VPS Managed', 'VPS Windows']) expect(screen.getByRole('heading', { name: n })).toBeInTheDocument()
  })
  it('Email menampilkan kartu harga paket', async () => {
    app('/email', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Belum ada layanan email' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Email Bisnis' })).toBeInTheDocument()
  })
})

describe('Tombol cari', () => {
  it('ada di topbar, bukan di sidebar, dan membuka pencarian', async () => {
    app('/')
    await screen.findByRole('heading', { level: 1, name: /Dorothy/ })
    const btn = screen.getByRole('button', { name: 'Cari layanan, domain, atau menu' })
    expect(btn.closest('header')).not.toBeNull()
    expect(btn.closest('aside')).toBeNull()
    await userEvent.click(btn)
    expect(await screen.findByRole('dialog', { name: 'Cari' })).toBeInTheDocument()
  })
})
