import { screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { allNavTargets } from './components/layout/nav'
import { AppRoutes } from './routes'
import { renderApp } from './test/render'

const AKUN = ['/akun', '/akun/keamanan', '/akun/aktivitas', '/akun/tagihan', '/akun/bagikan', '/akun/hubungkan', '/akun/keamanan/sesi', '/akun/aktivitas/masuk', '/akun/tagihan/metode', '/akun/tagihan/penagihan', '/akun/afiliasi/tautan', '/akun/password', '/akun/pengaturan-notifikasi', '/akun/pengumuman', '/akun/pengumuman/a1', '/akun/afiliasi']
const DETAIL = ['/domain/d1', '/domain/d1/dns', '/domain/d1/nameserver', '/domain/d1/kontak', '/domain/d1/forwarding', '/domain/d1/transfer', '/domain/d1/perpanjang', '/hosting/h1/backup', '/email/s1', '/email/s1/dns', '/email/s1/pengaturan', '/vps/v1', '/vps/v1/konsol', '/vps/v1/snapshot', '/vps/v1/firewall', '/vps/v1/jaringan', '/vps/v1/pengaturan', '/vps/v2', '/vps/v2/konsol', '/vps/v2/firewall', '/website/cms', '/website/aplikasi', '/website/source-code', '/domain/dns', '/buat-website/cms?hosting=h1', '/buat-website/docker?hosting=h1', '/buat-website/source-code']
const targets = [...new Set([...DETAIL, ...allNavTargets.map((t) => t.to).filter((t) => t.startsWith('/')), ...AKUN])]

afterEach(() => vi.restoreAllMocks())

describe('setiap rute menu terbuka tanpa galat', () => {
  it.each(targets)('%s', async (route) => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    renderApp(<AppRoutes />, { route })
    await waitFor(() => expect(screen.queryByRole('status', { name: 'Memuat halaman' })).toBeNull())
    expect(screen.queryByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeNull()
    expect(err).not.toHaveBeenCalled()
  })
  it('rute lama dialihkan', async () => {
    renderApp(<AppRoutes />, { route: '/profil?tab=keamanan' })
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/akun/keamanan'))
  })
})
