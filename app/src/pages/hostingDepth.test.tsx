import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createMockApi } from '../api/mockApi'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })

describe('Buat website dari hosting', () => {
  it('tombol membuka pilihan Website Siap Pakai, Aplikasi & Tools, dan Website Custom', async () => {
    app('/hosting/h1/aplikasi')
    await screen.findByText('tokobatiksekar.com')
    await userEvent.click(screen.getByRole('button', { name: 'Buat website' }))
    const menu = await screen.findByRole('menu', { name: 'Jenis website' })
    expect(within(menu).getAllByRole('menuitem').map((m) => m.textContent)).toEqual([
      expect.stringContaining('Website Siap Pakai'), expect.stringContaining('Aplikasi & Tools'), expect.stringContaining('Website Custom'),
    ])
    expect(within(menu).getByText(/WordPress, toko online/)).toBeInTheDocument()
  })
  it('memilih jenis dari halaman hosting membuka halaman pemasangan dengan hosting itu', async () => {
    app('/hosting/h1/aplikasi')
    await screen.findByText('tokobatiksekar.com')
    await userEvent.click(screen.getByRole('button', { name: 'Buat website' }))
    await userEvent.click(within(await screen.findByRole('menu', { name: 'Jenis website' })).getByRole('menuitem', { name: /Website Siap Pakai/ }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Website Siap Pakai' })).toBeInTheDocument()
    expect(screen.getByTestId('where')).toHaveTextContent('/buat-website/cms')
    expect(screen.getByText('Hosting Toko Batik')).toBeInTheDocument()
  })
  it('Website saya mendaftar website dari semua hosting, termasuk yang baru dibuat', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    app('/hosting', { api })
    await screen.findByRole('heading', { name: 'Website dan Aplikasi' })
    for (const b of (await within(screen.getByRole('main')).findAllByRole('button', { expanded: false })).filter((x) => x.hasAttribute('aria-controls'))) await userEvent.click(b)
    expect(await screen.findByText('tokobatiksekar.com')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').some((r) => /blog\.tokobatiksekar\.com/.test(r.textContent ?? ''))).toBe(true)
    await api.createApp('h3', { name: 'blog-baru', tech: 'WordPress' })
    expect(await screen.findByText(/^blog-baru\./)).toBeInTheDocument()
  })
})

describe('Backup, pengaturan, database', () => {
  it('Backup: buat sekarang dan pulihkan dengan konfirmasi', async () => {
    app('/hosting/h1/backup')
    expect(await screen.findByRole('heading', { name: 'Backup' })).toBeInTheDocument()
    const before = screen.getAllByRole('row').length
    await userEvent.click(screen.getByRole('button', { name: 'Buat backup sekarang' }))
    expect(await screen.findByText('Backup manual dibuat')).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByRole('row').length).toBe(before + 1))
    await userEvent.click(screen.getAllByRole('button', { name: /^Pulihkan/ })[0])
    const dlg = await screen.findByRole('dialog')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Pulihkan backup' }))
    expect(await screen.findByText('Backup dipulihkan')).toBeInTheDocument()
  })
  it('versi PHP dan batas memori ada di Web Server › PHP, Pengaturan hanya zona waktu', async () => {
    app('/hosting/h1/webserver/php')
    await screen.findByLabelText('Versi PHP')
    expect(screen.getByLabelText('Batas memori PHP')).toBeInTheDocument()
  })
  it('Pengaturan hanya berisi zona waktu', async () => {
    app('/hosting/h1/pengaturan')
    await screen.findByLabelText('Zona waktu')
    expect(screen.queryByLabelText('Versi PHP')).toBeNull()
  })
  it('Database: Buka phpMyAdmin menampilkan toast contoh', async () => {
    app('/hosting/h1/database')
    await screen.findByText('tokobatik_wp')
    await userEvent.click(screen.getByRole('button', { name: 'Buka phpMyAdmin' }))
    expect(await screen.findByText('phpMyAdmin dibuka (contoh)')).toBeInTheDocument()
  })
})

describe('Migrasi dan Perpanjang', () => {
  it('permintaan migrasi tampil sebagai daftar berstatus', async () => {
    app('/hosting/migrasi')
    await screen.findByRole('heading', { name: 'Migrasi hosting' })
    expect(screen.getByText('Belum ada permintaan migrasi.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Minta migrasi' }))
    const dlg = await screen.findByRole('dialog', { name: 'Minta migrasi' })
    await userEvent.type(within(dlg).getByLabelText('Alamat website lama'), 'tokolama.com')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Kirim permintaan' }))
    const row = await screen.findByRole('row', { name: /tokolama\.com/ })
    expect(row).toHaveTextContent('Diterima')
  })
  it('perpanjang membuat tagihan baru', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    const n = (await api.listInvoices()).length
    app('/hosting/perpanjang', { api })
    await screen.findByRole('heading', { name: 'Perpanjang hosting' })
    await userEvent.click(screen.getAllByRole('button', { name: /^Perpanjang/ })[0])
    const dlg = await screen.findByRole('dialog')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Lanjut perpanjang' }))
    await waitFor(async () => expect((await api.listInvoices()).length).toBe(n + 1))
    expect((await api.listInvoices())[0]).toMatchObject({ status: 'belum-dibayar' })
  })
})
