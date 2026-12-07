import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createMockApi } from '../api/mockApi'
import { AppRoutes } from '../routes'
import { crumbsFor } from '../components/layout/crumbs'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })

describe('crumbsFor', () => {
  it('menyusun jejak halaman', () => {
    expect(crumbsFor('/', undefined).map((c) => c.label)).toEqual(['Beranda'])
    expect(crumbsFor('/tagihan', undefined).map((c) => c.label)).toEqual(['Tagihan'])
    expect(crumbsFor('/hosting/h1/database', 'tokobatiksekar.com').map((c) => c.label)).toEqual(['Website dan Aplikasi', 'tokobatiksekar.com', 'Database'])
    expect(crumbsFor('/hosting/h1/aplikasi', 'tokobatiksekar.com')[0].href).toBe('/hosting')
  })
})

describe('Ringkasan: belum punya layanan', () => {
  it('menyapa lalu menawarkan tiga paket utama, promo, AI Builder, dan pencari paket; tanpa bagian lain', async () => {
    app('/', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { level: 1, name: /Dorothy/ })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Lengkapi akunmu' })).toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
    const order = ['Cari nama domain', 'Onlinekan website', 'Cloud VPS', 'Akhir tahun, saatnya onlinekan bisnismu', 'Belum punya website? Bikin pakai AI BuilderBaru', 'Belum yakin? Cari paket yang pas']
    const heads = screen.getAllByRole('heading').map((h) => h.textContent)
    const idx = order.map((t) => heads.indexOf(t))
    expect(idx.every((i) => i >= 0)).toBe(true)
    expect(idx).toEqual([...idx].sort((x, y) => x - y))
    for (const gone of ['Online dalam 3 langkah', 'Kenapa Jagoan Hosting']) expect(heads).not.toContain(gone)
    expect(screen.queryByRole('button', { name: 'Tutup pengingat' })).toBeNull()
    expect(screen.queryByText('Hubungi support')).toBeNull()
  })
  it('produk memakai harga dan tautan yang benar, termasuk VPS yang sudah tersedia', async () => {
    app('/', { scenario: 'baru' })
    await screen.findByRole('heading', { name: 'Cloud VPS' })
    expect(screen.getByRole('link', { name: /Lihat produk VPS/ })).toHaveAttribute('href', '/vps/produk')
    expect(screen.getByRole('link', { name: /Pilih paket hosting/ })).toHaveAttribute('href', '/pesan')
    expect(screen.getByRole('link', { name: /Coba AI Builder/ })).toHaveAttribute('href', '/ai-builder')
    expect(screen.queryByRole('link', { name: /Add-on/ })).toBeNull()
    expect(screen.getByText('Mulai Rp 15.000/thn')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Kabari aku saat tersedia' })).toBeNull()
  })
  it('mencari domain menampilkan hasil dengan tautan pesan', async () => {
    app('/', { scenario: 'baru' })
    await screen.findByRole('heading', { level: 1, name: /Dorothy/ })
    await userEvent.type(screen.getByLabelText('Nama domain'), 'tokobatiksekar')
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }))
    expect(await screen.findByText('tokobatiksekar.com')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pesan domain' })).toHaveAttribute('href', '/pesan')
  })
})

describe('Ringkasan: sudah punya layanan', () => {
  it('menampilkan banner tagihan yang tidak bisa ditutup, hal yang perlu diurus berurutan, dan filter layanan', async () => {
    app('/')
    expect(await screen.findByRole('heading', { level: 1, name: /Dorothy/ })).toBeInTheDocument()
    const banner = screen.getByRole('alert')
    expect(banner).toHaveTextContent('2 tagihan sudah lewat jatuh tempo')
    expect(banner).toHaveTextContent('Rp 465.350')
    expect(within(banner).queryByRole('button', { name: /tutup/i })).toBeNull()
    expect(within(banner).getByRole('link', { name: 'Bayar sekarang' })).toHaveAttribute('href', '/akun/tagihan?bayar=semua')
    expect(screen.getByText('Ada 4 hal yang perlu kamu urus. Selebihnya aman, layananmu berjalan normal.')).toBeInTheDocument()
    for (const name of ['Perlu kamu urus', 'Tagihan', 'Tiket bantuan']) expect(screen.queryByRole('region', { name })).toBeNull()
    expect(screen.getByRole('region', { name: 'Lengkapi akunmu' })).toHaveTextContent('2 dari 3 selesai')
    expect(screen.getByRole('region', { name: 'Layanan kamu' })).toHaveTextContent('Akan terminated')
    expect(screen.getByRole('heading', { name: 'Bikin website baru pakai AI Builder' })).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 5 dari 8 layanan')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^Domain 3$/ }))
    const rows = within(screen.getByRole('region', { name: 'Layanan kamu' })).getAllByRole('link')
    expect(rows.filter((r) => /Domain/.test(r.textContent ?? '')).length).toBeGreaterThanOrEqual(3)
  })
  it('Lengkapi akunmu hilang saat semua langkah selesai', async () => {
    const base = createMockApi('aktif', { delay: 0 })
    const done = { ...(await base.getCustomer()), setup: { emailVerified: true, billing: true, twoFactor: true } }
    app('/', { api: { ...base, getCustomer: async () => done } })
    await screen.findByRole('region', { name: 'Layanan kamu' })
    expect(screen.queryByRole('region', { name: 'Lengkapi akunmu' })).toBeNull()
  })
  it('tanpa tagihan terbuka dan tanpa item perhatian: tidak ada banner, sapaan normal', async () => {
    const base = createMockApi('aktif', { delay: 0 })
    app('/', { api: { ...base, listInvoices: async () => [], listAttention: async () => [] } })
    expect(await screen.findByText('Semua layananmu aman dan berjalan normal. Tinggal santai.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('Navigasi dan skeleton', () => {
  it('menampilkan skeleton saat membuka dan saat pindah halaman, lalu isi halaman', async () => {
    app('/', { delay: 40 })
    expect(screen.getByRole('status', { name: 'Memuat halaman' })).toBeInTheDocument()
    await screen.findByRole('heading', { level: 1, name: /Dorothy/ })
    expect(screen.queryByRole('status', { name: 'Memuat halaman' })).toBeNull()
    const menu = within(screen.getByRole('navigation', { name: 'Menu utama' }))
    await userEvent.click(menu.getByRole('button', { name: /^Domain/ }))
    expect(screen.getByRole('status', { name: 'Memuat halaman' })).toBeInTheDocument()
    expect(await screen.findByText('rumahkopisekar.id')).toBeInTheDocument()
    expect(screen.getByTestId('where')).toHaveTextContent('/domain')
  })
  it('halaman yang belum dibuat menampilkan penjelasan, bukan layar kosong', async () => {
    app('/pesan')
    expect(await screen.findByRole('heading', { name: 'Halaman ini belum dibuat' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kembali ke Beranda' })).toHaveAttribute('href', '/')
  })
})

describe('Detail hosting', () => {
  it('kartu pemakaian resource hanya tampil di Ringkasan, bukan di halaman lain', async () => {
    app('/hosting/h1')
    expect(await screen.findByText('4,5 GB terpakai')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Storage: 90% terpakai/ })).toBeInTheDocument()
    expect(screen.getByText('Penyimpanan hampir penuh')).toBeInTheDocument()
    expect(screen.getByText('Aktif')).toBeInTheDocument()
  })
  it('paket (dengan masa aktif) dan server tampil sebagai kartu terpisah', async () => {
    app('/hosting/h1')
    expect(await screen.findByRole('heading', { name: 'Paket Superstar' })).toBeInTheDocument()
    expect(screen.getByText('Berlaku sampai')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Paket Superstar' })).getByText('18 Des 2026')).toBeInTheDocument()
    expect(screen.getByText('15 hari')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar', { name: 'Sisa masa aktif' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Server' })).toBeInTheDocument()
    expect(screen.getByText('103.150.197.24')).toBeInTheDocument()
  })
  it('istilah teknis punya penjelasan lewat ikon info', async () => {
    app('/hosting/h1')
    await screen.findByText('Jumlah file')
    expect(screen.getByRole('button', { name: 'Apa itu Jumlah file?' })).toHaveAccessibleDescription(/disebut inode/)
    expect(screen.getByRole('button', { name: 'Apa itu Nameserver?' })).toBeInTheDocument()
  })
  it('halaman selain Ringkasan tidak memuat kartu pemakaian', async () => {
    app('/hosting/h1/database')
    expect(await screen.findByText('tokobatik_wp')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pemakaian resource' })).toBeNull()
  })
  it('meringkas sidebar otomatis, memberi peringatan storage, dan menu kedua membuka halaman lain', async () => {
    const { container } = app('/hosting/h1/aplikasi')
    expect(await screen.findByText('twibbon.tokobatiksekar.com')).toBeInTheDocument()
    expect(container.querySelector('aside')).toHaveAttribute('data-collapsed', 'true')
    expect(screen.getByRole('row', { name: /twibbon\.tokobatiksekar\.com/ })).toHaveTextContent('Berhenti')
    await userEvent.click(within(screen.getByRole('navigation', { name: 'Menu hosting' })).getByRole('link', { name: 'Database' }))
    expect(await screen.findByText('tokobatik_wp')).toBeInTheDocument()
    expect(screen.getByTestId('where')).toHaveTextContent('/hosting/h1/database')
  })
  it('tabel aplikasi punya tombol Kelola; menghentikan dan menjalankan ada di halaman website', async () => {
    app('/hosting/h1/aplikasi')
    await screen.findByText('twibbon.tokobatiksekar.com')
    const row = screen.getByRole('row', { name: /twibbon\.tokobatiksekar\.com/ })
    expect(within(row).queryByRole('button', { name: 'Jalankan' })).toBeNull()
    await userEvent.click(within(row).getByRole('link', { name: 'Kelola twibbon.tokobatiksekar.com' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Jalankan' }))
    expect(await screen.findByRole('button', { name: 'Hentikan' })).toBeInTheDocument()
  })
  it('nama domain panjang tidak melebihi kartu (truncate)', async () => {
    app('/hosting/h1/aplikasi')
    await screen.findByText('twibbon.tokobatiksekar.com')
    expect(within(screen.getByRole('main')).getByText('b6c20d5d.panel-01.xcube.id').className).toMatch(/truncate/)
  })
})

describe('Tagihan', () => {
  it('membayar satu tagihan mengubah statusnya', async () => {
    app('/tagihan')
    expect(await screen.findByText('INV-202611-0010')).toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('row', { name: /INV-202611-0010/ })).getByRole('button', { name: 'Bayar' }))
    const dlg = screen.getByRole('dialog', { name: 'Bayar tagihan' })
    expect(dlg).toHaveTextContent('Rp 30.350')
    await userEvent.click(within(dlg).getByRole('radio', { name: /QRIS/ }))
    await userEvent.click(within(dlg).getByRole('button', { name: 'Bayar sekarang' }))
    expect(await screen.findByText('Pembayaran diterima. Terima kasih!')).toBeInTheDocument()
    await waitFor(() => expect(within(screen.getByRole('row', { name: /INV-202611-0010/ })).getByText('Lunas')).toBeInTheDocument())
  })
  it('?bayar=semua langsung membuka pembayaran semua tagihan', async () => {
    app('/tagihan?bayar=semua')
    const dlg = await screen.findByRole('dialog', { name: 'Bayar tagihan' })
    expect(dlg).toHaveTextContent('Rp 465.350')
  })
})

describe('Tiket bantuan', () => {
  it('membuat tiket baru lewat dialog', async () => {
    app('/tiket')
    await screen.findByText('Email tidak bisa kirim ke Gmail')
    await userEvent.click(screen.getByRole('button', { name: 'Buka tiket baru' }))
    const dlg = screen.getByRole('dialog', { name: 'Buka tiket baru' })
    await userEvent.type(within(dlg).getByLabelText('Subjek'), 'Website lambat')
    await userEvent.type(within(dlg).getByLabelText('Ceritakan masalahnya'), 'Sejak kemarin sore.')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Kirim tiket' }))
    expect(await screen.findByText('Website lambat')).toBeInTheDocument()
    expect(screen.getByText('Baru dibuat, menunggu CS')).toBeInTheDocument()
  })
})

describe('Domain', () => {
  it('berganti tab dan menghubungkan domain luar', async () => {
    app('/domain')
    expect(await screen.findByText('rumahkopisekar.id')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Domain luar/ }))
    expect(screen.getByText('tokoku.net')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Hubungkan domain luar' }))
    const dlg = screen.getByRole('dialog', { name: 'Hubungkan domain luar' })
    await userEvent.type(within(dlg).getByLabelText('Nama domain'), 'tokoku.id')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Hubungkan' }))
    expect(await screen.findByText('tokoku.id')).toBeInTheDocument()
  })
})

describe('Cloud VPS, Email, AI Builder, Integrasi, Profil', () => {
  it('Email: menambah akun email', async () => {
    app('/hosting/h1/email')
    await screen.findByText('admin@tokobatiksekar.com')
    await userEvent.click(screen.getByRole('button', { name: 'Tambah akun email' }))
    const dlg = screen.getByRole('dialog', { name: 'Tambah akun email' })
    await userEvent.type(within(dlg).getByLabelText('Nama akun'), 'halo')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Tambah akun' }))
    expect(await screen.findByText('halo@tokobatiksekar.com')).toBeInTheDocument()
  })
  it('AI Builder: dari keadaan kosong membuat draf website', async () => {
    app('/ai-builder')
    expect(await screen.findByText('Belum ada website dari AI Builder')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Buat website baru' })[0])
    const dlg = screen.getByRole('dialog', { name: 'Buat website baru' })
    await userEvent.type(within(dlg).getByLabelText('Nama proyek'), 'Toko Batik Sekar')
    await userEvent.type(within(dlg).getByLabelText('Ceritakan bisnismu'), 'Kami menjual batik tulis dari Cirebon.')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Buat draf' }))
    expect(await screen.findByText('Toko Batik Sekar', undefined, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getByText('Draf siap')).toBeInTheDocument()
  })
  it('Integrasi: membuat token menampilkan nilainya sekali, dan mencabut akses meminta konfirmasi', async () => {
    app('/integrasi')
    await screen.findByText('ical-token')
    await userEvent.click(screen.getByRole('button', { name: 'Buat token' }))
    const dlg = screen.getByRole('dialog', { name: 'Buat token MCP' })
    await userEvent.type(within(dlg).getByLabelText('Nama token'), 'laptop-kerja')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Buat token' }))
    expect(await screen.findByText(/^jh_mcp_/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Selesai' }))
    expect(screen.getByText('laptop-kerja')).toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('row', { name: /ical-token/ })).getByRole('button', { name: 'Cabut akses' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cabut akses' }))
    expect(screen.queryByText('ical-token')).toBeNull()
  })
  it('Profil: menyimpan profil, memvalidasi password baru, dan mengeluarkan sesi lain', async () => {
    app('/profil')
    expect(await screen.findByLabelText('Nama lengkap')).toHaveValue('Dorothy Rodriguez')
    await userEvent.click(screen.getByRole('button', { name: 'Simpan perubahan' }))
    expect(await screen.findByText('Perubahan profil tersimpan')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: 'Keamanan' }))
    await userEvent.type(screen.getByLabelText('Password baru'), 'abc')
    await userEvent.click(screen.getByRole('button', { name: 'Ubah password' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Password minimal 8 karakter.')
    await userEvent.click(screen.getByRole('button', { name: 'Keluarkan Safari · iPhone' }))
    expect(screen.queryByText('Safari · iPhone')).toBeNull()
    await userEvent.click(screen.getByRole('tab', { name: 'Aktivitas' }))
    expect(screen.getByText('SSL tokobatiksekar.com diperpanjang otomatis')).toBeInTheDocument()
  })
})

describe('Footer', () => {
  it('menampilkan copyright dengan tahun berjalan', async () => {
    app('/')
    await screen.findByRole('heading', { level: 1, name: /Dorothy/ })
    expect(screen.getByRole('contentinfo')).toHaveTextContent(`© ${new Date().getFullYear()} Jagoan Hosting`)
  })
})
