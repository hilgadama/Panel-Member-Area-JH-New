import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './routes'
import { renderApp } from './test/render'

const ROUTES = [
  '/hosting', '/hosting/migrasi', '/hosting/perpanjang', '/hosting/h1', '/hosting/h1/aplikasi', '/hosting/h1/website/ap1', '/hosting/h1/website/ap1/logs', '/hosting/h1/website/ap1/domain', '/hosting/h1/website/ap1/domain/redirect', '/hosting/h1/website/ap1/migrasi', '/hosting/h1/website/ap1/deployment', '/hosting/h1/website/ap1/file-manager', '/hosting/h1/database', '/hosting/h1/ftp', '/hosting/h1/email',
  '/hosting/h1/file-manager', '/hosting/h1/keamanan', '/hosting/h1/pengaturan',
  '/domain', '/domain/daftar', '/domain/transfer', '/domain/eksternal', '/domain/early-renewal', '/email/early-renewal', '/domain/d1', '/domain/d1/dns', '/domain/d1/nameserver', '/domain/d1/pengaturan', '/domain/d4/nameserver', '/hosting/h1/backup', '/email/s1', '/email/s1/dns', '/email/s1/pengaturan', '/email/s2', '/vps/v1', '/vps/v1/konsol', '/vps/v1/snapshot', '/vps/v1/firewall', '/vps/v1/jaringan', '/vps/v1/pengaturan', '/vps/v2', '/vps/v2/konsol', '/vps/v2/firewall', '/website/cms', '/website/aplikasi', '/website/source-code', '/domain/dns', '/buat-website/cms?hosting=h1', '/buat-website/docker?hosting=h1', '/buat-website/source-code',
  '/vps', '/vps/produk', '/email', '/email/beli', '/addon', '/ai-builder', '/tiket', '/integrasi',
  '/akun', '/akun/keamanan', '/akun/aktivitas', '/akun/tagihan', '/akun/bagikan', '/akun/hubungkan', '/akun/keamanan/sesi', '/akun/aktivitas/masuk', '/akun/tagihan/metode', '/akun/tagihan/penagihan', '/akun/afiliasi/tautan', '/akun/password', '/akun/pengaturan-notifikasi', '/akun/pengumuman', '/akun/pengumuman/a1', '/akun/afiliasi',
]
const CASES: [string, 'aktif' | 'baru'][] = [['/', 'aktif'], ['/', 'baru'], ...ROUTES.map((r): [string, 'aktif'] => [r, 'aktif'])]

describe('aturan tombol di setiap halaman', () => {
  it.each(CASES)('%s (%s)', async (route, scenario) => {
    const { container } = renderApp(<AppRoutes />, { route, scenario })
    await waitFor(() => expect(screen.queryByRole('status', { name: 'Memuat halaman' })).toBeNull())
    await screen.findByRole('heading', { level: 1 })
    const main = container.querySelector('main') ?? container
    const primaries = [...main.querySelectorAll('[data-variant="primary"]')].filter((el) => !el.closest('[role="dialog"]') && !el.hasAttribute('data-repeat'))
    expect(primaries.map((p) => p.textContent), 'maksimal satu primary per halaman').toHaveLength(Math.min(primaries.length, 1))
    expect(main.querySelectorAll('[role="row"] [data-variant="primary"], [role="listitem"] [data-variant="primary"]')).toHaveLength(0)
    container.querySelectorAll('[data-variant="icon"]').forEach((el) => {
      expect((el.getAttribute('aria-label') ?? el.textContent ?? '').trim(), 'tombol ikon wajib berlabel').not.toBe('')
    })
  })
})
