import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createMockApi } from '../api/mockApi'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })

describe('Email saya', () => {
  it('mendaftar layanan per domain dengan pemakaian akun dan status DNS', async () => {
    app('/email')
    expect(await screen.findByRole('heading', { name: 'Email saya' })).toBeInTheDocument()
    const a = await screen.findByRole('row', { name: /tokobatiksekar\.com/ })
    expect(a).toHaveTextContent('Bisnis')
    expect(a).toHaveTextContent('5 / 25 akun')
    expect(a).toHaveTextContent('Lengkap')
    expect(screen.getByRole('row', { name: /batiksekar\.id/ })).toHaveTextContent('Belum lengkap')
    expect(screen.getByRole('link', { name: 'Kelola email tokobatiksekar.com' })).toHaveAttribute('href', '/email/s1')
  })
  it('tanpa layanan menampilkan kartu harga', async () => {
    app('/email', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Belum ada layanan email' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Pilih paket' })).toHaveLength(3)
  })
})

describe('Akun email', () => {
  it('membuat akun dengan validasi nama dan kata sandi', async () => {
    app('/email/s1')
    await screen.findByRole('heading', { level: 1, name: 'tokobatiksekar.com' })
    await userEvent.click(await screen.findByRole('button', { name: 'Buat akun' }))
    const dlg = await screen.findByRole('dialog', { name: 'Buat akun email' })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Buat akun' }))
    expect(within(dlg).getByText('Isi nama akun dulu.')).toBeInTheDocument()
    await userEvent.type(within(dlg).getByLabelText('Nama akun'), 'Halo Dunia')
    await userEvent.type(within(dlg).getByLabelText('Kata sandi'), 'pendek')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Buat akun' }))
    expect(within(dlg).getByText('Pakai huruf kecil, angka, titik, atau minus.')).toBeInTheDocument()
    expect(within(dlg).getByText('Kata sandi minimal 10 karakter.')).toBeInTheDocument()
    expect(within(dlg).getByText('Kekuatan: lemah')).toBeInTheDocument()
    await userEvent.clear(within(dlg).getByLabelText('Nama akun'))
    await userEvent.type(within(dlg).getByLabelText('Nama akun'), 'halo')
    await userEvent.clear(within(dlg).getByLabelText('Kata sandi'))
    await userEvent.type(within(dlg).getByLabelText('Kata sandi'), 'KataSandi-Kuat-2026')
    expect(within(dlg).getByText('Kekuatan: kuat')).toBeInTheDocument()
    await userEvent.click(within(dlg).getByRole('button', { name: 'Buat akun' }))
    expect(await screen.findByText('Akun halo@tokobatiksekar.com berhasil dibuat')).toBeInTheDocument()
    expect(await screen.findByRole('row', { name: /halo@tokobatiksekar\.com/ })).toBeInTheDocument()
  })
  it('batas paket penuh menonaktifkan Buat akun dan menjelaskan alasannya', async () => {
    app('/email/s2')
    await screen.findByRole('heading', { level: 1, name: 'batiksekar.id' })
    expect(await screen.findByRole('button', { name: 'Buat akun' })).toBeDisabled()
    expect(screen.getByText(/Batas paket Starter tercapai \(5 akun\)/)).toBeInTheDocument()
  })
  it('webmail, ganti kata sandi, dan hapus akun', async () => {
    app('/email/s1')
    const row = await screen.findByRole('row', { name: /admin@tokobatiksekar\.com/ })
    expect(within(row).getByRole('link', { name: 'Buka webmail' })).toHaveAttribute('href', 'https://webmail.jagoanhosting.com')
    await userEvent.click(within(row).getByRole('button', { name: 'Ganti kata sandi admin@tokobatiksekar.com' }))
    const dlg = await screen.findByRole('dialog', { name: 'Ganti kata sandi' })
    await userEvent.type(within(dlg).getByLabelText('Kata sandi baru'), 'KataSandi-Baru-2026')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan kata sandi' }))
    expect(await screen.findByText('Kata sandi admin@tokobatiksekar.com diganti')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Hapus akun info@tokobatiksekar.com' }))
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Hapus akun' }))
    await waitFor(() => expect(screen.queryByRole('row', { name: /info@tokobatiksekar\.com/ })).toBeNull())
  })
})

describe('DNS email', () => {
  it('Cek resolve dua tahap sampai semua terpasang', async () => {
    app('/email/s2/dns')
    await screen.findByRole('heading', { name: 'DNS email' })
    expect(await screen.findAllByText('Belum')).toHaveLength(3)
    await userEvent.click(screen.getByRole('button', { name: 'Cek resolve' }))
    expect(await screen.findByText('Masih ada rekaman yang belum terpasang')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cek resolve' }))
    expect(await screen.findByText('DNS email sudah lengkap')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryAllByText('Belum')).toHaveLength(0))
  })
  it('Pasang otomatis menambah rekaman ke DNS domain', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    app('/email/s2/dns', { api })
    await userEvent.click(await screen.findByRole('button', { name: 'Pasang otomatis' }))
    expect(await screen.findByText('Rekaman email dipasang di DNS batiksekar.id')).toBeInTheDocument()
    const dns = await api.listDns('d2')
    expect(dns.map((r) => r.name)).toEqual(expect.arrayContaining(['default._domainkey', '_dmarc']))
  })
})

describe('Pengaturan alias', () => {
  it('menambah dan menghapus alias', async () => {
    app('/email/s1/pengaturan')
    await screen.findByRole('heading', { name: 'Alias dan penerusan' })
    await userEvent.type(screen.getByLabelText('Alias'), 'sales')
    await userEvent.click(screen.getByRole('button', { name: 'Tambah alias' }))
    expect(await screen.findByRole('row', { name: /sales@tokobatiksekar\.com/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Hapus alias sales@tokobatiksekar.com' }))
    await waitFor(() => expect(screen.queryByRole('row', { name: /sales@tokobatiksekar\.com/ })).toBeNull())
  })
})

describe('Beli email, perpanjang, early renewal', () => {
  it('Beli email: paket, domain, durasi, ringkasan', async () => {
    app('/email/beli')
    await screen.findByRole('heading', { name: 'Beli email' })
    await userEvent.click(screen.getByRole('radio', { name: /Email Bisnis/ }))
    await userEvent.selectOptions(await screen.findByLabelText('Domain'), 'tokobatiksekar.com')
    await userEvent.click(screen.getByRole('radio', { name: /^2 tahun/ }))
    const sum = screen.getByRole('region', { name: 'Ringkasan pesanan' })
    expect(sum).toHaveTextContent('Email Bisnis')
    expect(sum).toHaveTextContent('tokobatiksekar.com')
    expect(sum).toHaveTextContent('Rp 1.080.000')
    expect(within(sum).getByRole('link', { name: 'Lanjut ke pemesanan' })).toHaveAttribute('href', '/pesan')
  })
  it('perpanjang email membuat tagihan', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    const n = (await api.listInvoices()).length
    app('/email/s1', { api })
    await userEvent.click(await screen.findByRole('button', { name: 'Perpanjang' }))
    const dlg = await screen.findByRole('dialog')
    expect(within(dlg).getAllByRole('radio')).toHaveLength(3)
    await userEvent.click(within(dlg).getByRole('button', { name: 'Lanjut perpanjang' }))
    await waitFor(async () => expect((await api.listInvoices()).length).toBe(n + 1))
  })
  it('Early renewal email mengisi pesan chat', async () => {
    app('/email/early-renewal')
    await screen.findByRole('heading', { name: 'Early renewal' })
    const row = await screen.findByRole('row', { name: /tokobatiksekar\.com/ })
    expect(row).toHaveTextContent(/Sisa \d+ hari/)
    await userEvent.click(within(row).getByRole('button', { name: /Ajukan lewat support/ }))
    const chat = await screen.findByRole('dialog', { name: 'Chat dengan CS' })
    expect((within(chat).getByLabelText('Tulis pesan') as HTMLInputElement).value).toContain('early renewal email tokobatiksekar.com')
  })
})
