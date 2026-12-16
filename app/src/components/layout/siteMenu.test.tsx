import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../../routes'
import { renderApp } from '../../test/render'

const app = (route: string) => renderApp(<AppRoutes />, { route })
const hostingNav = () => within(screen.getByRole('navigation', { name: 'Menu hosting' }))
const siteNav = () => within(screen.getByRole('navigation', { name: 'Menu website' }))

describe('Sidebar: satu level per sidebar', () => {
  it('sidebar hosting hanya berisi menu hosting, tanpa daftar website, dengan satu dropdown', async () => {
    app('/hosting/h1')
    await hostingNav().findByRole('link', { name: /^FTP/ })
    expect(hostingNav().getAllByRole('button', { name: /^Ganti / })).toHaveLength(1)
    expect(hostingNav().getByRole('button', { name: 'Ganti hosting' })).toBeInTheDocument()
    expect(hostingNav().queryByRole('link', { name: 'Log' })).toBeNull()
    expect(hostingNav().queryByText(/Website di hosting ini/)).toBeNull()
    expect(hostingNav().getByRole('link', { name: /^Daftar Website/ })).toHaveAttribute('href', '/hosting/h1/aplikasi')
  })
  it('dropdown Ganti hosting tidak memakai kolom cari bila hostingnya 5 atau kurang, dan lebarnya tetap', async () => {
    app('/hosting/h1')
    await userEvent.click(await hostingNav().findByRole('button', { name: 'Ganti hosting' }))
    const menu = await screen.findByRole('menu', { name: 'Ganti hosting' })
    expect(within(menu).getAllByRole('menuitem').length).toBeLessThanOrEqual(5)
    expect(within(menu).queryByRole('textbox')).toBeNull()
    expect(menu.className).not.toContain('w-full')
  })
  it('sidebar website berisi menu website, satu dropdown website, dan tautan naik ke hosting', async () => {
    app('/hosting/h1/website/ap1')
    await siteNav().findByRole('link', { name: 'Log' })
    expect(screen.queryByRole('navigation', { name: 'Menu hosting' })).toBeNull()
    expect(siteNav().getAllByRole('button', { name: /^Ganti / })).toHaveLength(1)
    expect(siteNav().getByRole('button', { name: 'Ganti website' })).toBeInTheDocument()
    for (const n of ['Ringkasan', 'File manager', 'Log', 'SSL', 'Cron Job']) expect(siteNav().getByRole('link', { name: n })).toBeInTheDocument()
    expect(siteNav().queryByRole('link', { name: 'Database' })).toBeNull()
    expect(await siteNav().findByRole('link', { name: /Kembali ke hosting.*Hosting Toko Batik/ })).toHaveAttribute('href', '/hosting/h1')
    expect(within(screen.getByRole('main')).queryByRole('tab')).toBeNull()
  })
  it('pengalih website hanya menampilkan website di hosting yang sama dan menjaga halaman yang dibuka', async () => {
    app('/hosting/h1/website/ap1/logs')
    await siteNav().findByRole('link', { name: 'Log' })
    await userEvent.click(siteNav().getByRole('button', { name: 'Ganti website' }))
    const items = within(screen.getByRole('menu')).getAllByRole('menuitem')
    expect(items.length).toBeGreaterThan(1)
    items.forEach((i) => expect(i.textContent).toMatch(/tokobatiksekar|xcube/))
    await userEvent.click(items.find((i) => /blog/.test(i.textContent ?? ''))!)
    expect(await within(screen.getByRole('main')).findByRole('heading', { name: /^blog\.tokobatiksekar\.com/ })).toBeInTheDocument()
    expect(await within(screen.getByRole('main')).findByText('Catatan terbaru dari website ini.')).toBeInTheDocument()
  })
  it('menu hosting: 11 item dengan Web Server berisi Konfigurasi dan PHP', async () => {
    app('/hosting/h1')
    await hostingNav().findByRole('link', { name: /^FTP/ })
    const labels = ['Dashboard', 'Daftar Website', 'Database', 'FTP', 'Web Server', 'Email', 'Backup', 'File manager', 'Cache', 'Keamanan', 'Pengaturan']
    const seen = [...hostingNav().getAllByRole('link'), ...hostingNav().getAllByRole('button', { name: /^(Web Server|Database|Detail Hosting)$/ })].map((e) => e.textContent ?? '')
    for (const l of labels) expect(seen.some((t) => t.startsWith(l))).toBe(true)
    expect(hostingNav().queryByRole('link', { name: 'PHP' })).toBeNull()
    await userEvent.click(hostingNav().getByRole('button', { name: 'Web Server' }))
    expect(await hostingNav().findByRole('link', { name: 'Konfigurasi' })).toHaveAttribute('href', '/hosting/h1/webserver')
    expect(hostingNav().getByRole('link', { name: 'PHP' })).toHaveAttribute('href', '/hosting/h1/webserver/php')
  })
  it('Web Server terbuka sendiri saat halaman PHP dibuka', async () => {
    app('/hosting/h1/webserver/php')
    expect(await hostingNav().findByRole('link', { name: 'PHP' })).toBeInTheDocument()
  })
  it('menu website: Web Server berisi VHost dan membuka halamannya', async () => {
    app('/hosting/h1/website/ap1/webserver/vhost')
    expect(await siteNav().findByRole('link', { name: 'VHost' })).toHaveAttribute('href', '/hosting/h1/website/ap1/webserver/vhost')
    expect(await screen.findByText(/Pengaturan server khusus untuk/)).toBeInTheDocument()
    expect(siteNav().queryByRole('link', { name: 'Deployment' })).toBeNull()
  })
  it('SSL menampilkan domain aplikasi; Cron Job bisa ditambah', async () => {
    app('/hosting/h1/website/ap1/ssl')
    expect((await screen.findAllByText(/Let's Encrypt/)).length).toBeGreaterThan(0)
    app('/hosting/h1/website/ap1/cron')
    await userEvent.click(await screen.findByRole('button', { name: 'Tambah Cron Job' }))
    await userEvent.type(screen.getByLabelText('Perintah'), 'php backup.php')
    await userEvent.click(screen.getByRole('button', { name: 'Tambah' }))
    expect(await screen.findByText('php backup.php')).toBeInTheDocument()
  })
  it('Backup punya tab Website, Database, Email; Email dan Cache punya halamannya', async () => {
    app('/hosting/h1/backup')
    await userEvent.click(await screen.findByRole('tab', { name: 'Database' }))
    expect(await screen.findByText(/120 MB/)).toBeInTheDocument()
    app('/hosting/h1/email')
    expect(await screen.findByText('Domain harus terverifikasi')).toBeInTheDocument()
    app('/hosting/h1/cache')
    expect(await screen.findByRole('button', { name: 'Bersihkan cache' })).toBeInTheDocument()
  })
  it('File manager hosting menuju root, File manager website menuju folder website itu', async () => {
    app('/hosting/h1/file-manager')
    expect(await hostingNav().findByRole('link', { name: 'File manager' })).toHaveAttribute('href', '/hosting/h1/file-manager')
    app('/hosting/h1/website/ap1/file-manager')
    expect(await screen.findByText(/Folder website ini: \/public_html\//)).toBeInTheDocument()
  })
  it('Kelola di daftar website membuka halaman website itu', async () => {
    app('/hosting')
    const link = (await screen.findAllByRole('link', { name: /^Kelola (?!Hosting)/ }))[0]
    expect(link.getAttribute('href')).toMatch(/^\/hosting\/h\d+\/website\//)
  })
})

describe('Menu website: Domain dan Migrasi', () => {
  it('Domain terbuka jadi Kelola domain dan Redirect; domain bisa ditambah', async () => {
    app('/hosting/h1/website/ap1')
    await userEvent.click(await siteNav().findByRole('button', { name: 'Domain' }))
    expect(siteNav().getByRole('link', { name: 'Redirect' })).toHaveAttribute('href', '/hosting/h1/website/ap1/domain/redirect')
    await userEvent.click(await screen.findByRole('button', { name: 'Tambah domain' }))
    await userEvent.type(screen.getByLabelText('Nama domain'), 'batiksekar.id')
    await userEvent.click(screen.getByRole('button', { name: 'Tambahkan' }))
    expect(screen.getByRole('button', { name: 'Hapus batiksekar.id' })).toBeInTheDocument()
  })
  it('Redirect: tampilan kosong lalu tambah', async () => {
    app('/hosting/h1/website/ap1/domain/redirect')
    await userEvent.click(await screen.findByRole('button', { name: 'Tambah redirect' }))
    await userEvent.type(screen.getByLabelText('Dari alamat'), 'promo')
    await userEvent.type(screen.getByLabelText('Alihkan ke'), 'https://tokoku.com/diskon')
    await userEvent.click(screen.getByRole('button', { name: 'Simpan redirect' }))
    expect(screen.getByRole('button', { name: 'Hapus redirect /promo' })).toBeInTheDocument()
  })
  it('Migrasi meminta alamat, username, dan password', async () => {
    app('/hosting/h1/website/ap1/migrasi')
    await userEvent.click(await screen.findByRole('button', { name: 'Kirim permintaan' }))
    expect(screen.getByText('Isi password cPanel dulu.')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Alamat website lama'), 'tokolama.com')
    await userEvent.type(screen.getByLabelText('Username cPanel lama'), 'tokolama')
    await userEvent.type(screen.getByLabelText('Password cPanel lama'), 'contoh-sandi')
    await userEvent.click(screen.getByRole('button', { name: 'Kirim permintaan' }))
    expect(await screen.findByRole('row', { name: /tokolama\.com/ })).toHaveTextContent('Diterima')
  })
})

describe('Penamaan hosting', () => {
  it('kartu hosting memakai nama layanan, bukan domain, dan File manager hosting menyebut root', async () => {
    app('/hosting/h1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Hosting Toko Batik' })).toBeInTheDocument()
    expect(screen.queryByText(/Web Hosting ·/)).toBeNull()
  })
})

describe('Halaman website menyebut hostingnya', () => {
  it('kartu ringkasan dan Informasi menautkan ke hosting induk', async () => {
    app('/hosting/h1/website/ap1')
    const card = await screen.findByRole('region', { name: 'Ringkasan website' })
    const link = await within(card).findByRole('link', { name: /Hosting Toko Batik/ })
    expect(link).toHaveTextContent('Buka hosting')
    expect(card).toHaveTextContent('Website ini berjalan di hosting')
    expect(link).toHaveAttribute('href', '/hosting/h1')
    expect(card).toHaveTextContent('Paket Superstar')
    expect(within(screen.getByRole('main')).getAllByRole('link', { name: /Hosting Toko Batik/ })).toHaveLength(2)
  })
})
