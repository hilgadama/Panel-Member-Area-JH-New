import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string) => renderApp(<AppRoutes />, { route })

describe('menu Akun di avatar', () => {
  it('berisi menu Akun sesuai urutan, dengan jumlah tagihan dan kepala nama serta email', async () => {
    app('/')
    await screen.findByRole('heading', { level: 1, name: /Dorothy/ })
    await userEvent.click(screen.getByRole('button', { name: /Menu akun/ }))
    const menu = screen.getByRole('menu', { name: /Menu akun/ })
    expect(within(menu).getByText('Dorothy Rodriguez')).toBeInTheDocument()
    expect(within(menu).getByText('dorothy@tokobatiksekar.com')).toBeInTheDocument()
    await within(menu).findByText('3')
    expect(within(menu).getAllByRole('menuitem').map((i) => i.textContent)).toEqual(
      ['Tagihan3', 'Informasi akun', 'Keamanan', 'Aktivitas', 'Notifikasi', 'Knowledge base JH', 'Afiliasi', 'Keluar'])
    expect(within(menu).getByRole('menuitem', { name: /Tagihan/ })).toHaveAttribute('href', '/akun/tagihan')
    const kb = within(menu).getByRole('menuitem', { name: 'Knowledge base JH' })
    expect(kb).toHaveAttribute('target', '_blank')
    expect(kb.getAttribute('rel')).toMatch(/noopener/)
  })
})

describe('rute Akun', () => {
  it('/akun menampilkan data diri, /akun/keamanan password, /akun/aktivitas riwayat', async () => {
    const a = app('/akun')
    expect(await screen.findByLabelText('Nama lengkap')).toHaveValue('Dorothy Rodriguez')
    a.unmount()
    const b = app('/akun/keamanan')
    expect(await screen.findByLabelText('Password baru')).toBeInTheDocument()
    b.unmount()
    app('/akun/aktivitas')
    expect(await screen.findByText('SSL tokobatiksekar.com diperpanjang otomatis')).toBeInTheDocument()
  })
  it('tab di halaman Akun berpindah rute', async () => {
    app('/akun')
    await screen.findByLabelText('Nama lengkap')
    await userEvent.click(screen.getByRole('tab', { name: 'Keamanan' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/akun/keamanan')
  })
  it('/akun/tagihan menampilkan daftar tagihan', async () => {
    app('/akun/tagihan')
    expect(await screen.findByText('INV-202611-0010')).toBeInTheDocument()
  })
})

describe('URL lama tetap berfungsi', () => {
  it('/tagihan?bayar=semua berakhir di /akun/tagihan dengan pop up tagihan yang perlu dibayar', async () => {
    app('/tagihan?bayar=semua')
    expect(await screen.findByRole('dialog', { name: 'Tagihan yang perlu dibayar' })).toHaveTextContent('Rp 465.350')
    expect(screen.getByTestId('where')).toHaveTextContent('/akun/tagihan')
  })
  it('/profil?tab=keamanan berakhir di /akun/keamanan, dan /profil di /akun', async () => {
    const a = app('/profil?tab=keamanan')
    expect(await screen.findByLabelText('Password baru')).toBeInTheDocument()
    expect(screen.getByTestId('where')).toHaveTextContent('/akun/keamanan')
    a.unmount()
    app('/profil')
    expect(await screen.findByLabelText('Nama lengkap')).toBeInTheDocument()
    expect(screen.getByTestId('where')).toHaveTextContent('/akun')
  })
})

describe('Notifikasi dan Afiliasi', () => {
  it('saklar notifikasi berlabel, berubah, dan memberi toast', async () => {
    app('/akun/notifikasi')
    const sw = await screen.findByRole('switch', { name: 'Info produk dan promo' })
    expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(sw)
    expect(sw).toHaveAttribute('aria-checked', 'true')
    expect(await screen.findByText('Pengaturan notifikasi disimpan')).toBeInTheDocument()
  })
  it('Afiliasi menampilkan tautan rujukan dan tombol ikon Salin tautan', async () => {
    app('/akun/afiliasi')
    expect(await screen.findByText(/jagoanhosting\.com\/ref\/dorothy/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Salin tautan' }))
    expect(await screen.findByText('Tautan disalin')).toBeInTheDocument()
  })
})
