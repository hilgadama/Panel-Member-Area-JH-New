import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createMockApi } from '../api/mockApi'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })

describe('Daftar domain multi-ekstensi', () => {
  it('menampilkan lima ekstensi, memilih beberapa, dan menjumlahkan harga', async () => {
    app('/domain/daftar')
    await screen.findByRole('heading', { name: 'Cari domain' })
    await userEvent.type(screen.getByLabelText('Nama domain'), 'tokobatiksekar')
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }))
    expect(await screen.findByRole('status', { name: 'Mencari domain' })).toBeInTheDocument()
    const boxes = await screen.findAllByRole('checkbox', {}, { timeout: 3000 })
    expect(boxes.map((b) => b.getAttribute('aria-label'))).toEqual(['tokobatiksekar.com', 'tokobatiksekar.id', 'tokobatiksekar.co.id', 'tokobatiksekar.net', 'tokobatiksekar.my.id', 'tokobatiksekar.web.id', 'tokobatiksekar.sch.id'])
    expect(screen.queryByRole('link', { name: 'Lanjut ke pemesanan' })).toBeNull()
    await userEvent.click(boxes[0])
    await userEvent.click(boxes[1])
    expect(screen.getByText('2 domain dipilih')).toBeInTheDocument()
    expect(screen.getByText('Rp 400.000')).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'Mencari domain' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Lanjut ke pemesanan' })).toHaveAttribute('href', '/pesan')
  })
  it('ekstensi yang sudah dipakai tidak bisa dipilih', async () => {
    app('/domain/daftar')
    await screen.findByRole('heading', { name: 'Cari domain' })
    await userEvent.type(screen.getByLabelText('Nama domain'), 'google')
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }))
    const com = await screen.findByRole('checkbox', { name: 'google.com' }, { timeout: 3000 })
    expect(com).toBeDisabled()
    expect(screen.getAllByText('Sudah dipakai').length).toBeGreaterThan(0)
    expect(screen.getByRole('checkbox', { name: 'google.net' })).toBeEnabled()
  })
})

describe('Cari domain: bento dan pencarian', () => {
  it('sebelum mencari ada empat pilihan ekstensi; memilih satu menaruhnya paling atas di hasil', async () => {
    app('/domain/daftar')
    await screen.findByRole('heading', { name: 'Cari domain' })
    const tiles = within(screen.getByRole('list', { name: 'Pilihan ekstensi' })).getAllByRole('button')
    expect(tiles).toHaveLength(4)
    await userEvent.click(screen.getByRole('button', { name: 'Cari dengan .sch.id' }))
    expect(screen.getByText(/Hasil dengan/)).toHaveTextContent('.sch.id')
    await userEvent.type(screen.getByLabelText('Nama domain'), 'smpnegeri')
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }))
    const boxes = await screen.findAllByRole('checkbox', {}, { timeout: 3000 })
    expect(boxes[0]).toHaveAccessibleName('smpnegeri.sch.id')
    expect(screen.queryByRole('list', { name: 'Pilihan ekstensi' })).toBeNull()
  })
  it('mencari tanpa mengetik nama menampilkan petunjuk', async () => {
    app('/domain/daftar')
    await screen.findByRole('heading', { name: 'Cari domain' })
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Ketik nama domain dulu')
  })
})

describe('Transfer domain', () => {
  const fill = async (name: string) => {
    await screen.findByRole('heading', { name: 'Transfer domain' })
    await userEvent.type(screen.getByLabelText('Nama domain'), name)
    await userEvent.type(screen.getByLabelText('Kode transfer (EPP)'), 'abc123')
    await userEvent.click(screen.getByRole('button', { name: 'Cek transfer' }))
  }
  it('lolos: tampil syarat dan biaya, diajukan, lalu muncul di daftar permintaan', async () => {
    app('/domain/transfer')
    await fill('tokoku.com')
    const res = await screen.findByRole('region', { name: 'Hasil cek transfer' })
    expect(res).toHaveTextContent('Domain bisa ditransfer')
    expect(res).toHaveTextContent('Rp 165.000')
    await userEvent.click(within(res).getByRole('button', { name: 'Ajukan transfer' }))
    expect(await screen.findByText('Permintaan transfer dikirim')).toBeInTheDocument()
    expect(await screen.findByRole('row', { name: /tokoku\.com/ })).toHaveTextContent('Menunggu persetujuan')
    expect(screen.getByRole('link', { name: 'Lanjut ke pemesanan' })).toHaveAttribute('href', '/pesan')
  })
  it('menampilkan empat langkah transfer di bawah form', async () => {
    app('/domain/transfer')
    await screen.findByRole('heading', { name: 'Transfer domain' })
    expect(within(screen.getByRole('list', { name: 'Langkah transfer domain' })).getAllByRole('listitem')).toHaveLength(4)
  })
  it('gagal: domain terkunci menampilkan langkah perbaikan dan tidak bisa diajukan', async () => {
    app('/domain/transfer')
    await fill('terkunci.com')
    const res = await screen.findByRole('region', { name: 'Hasil cek transfer' })
    expect(res).toHaveTextContent('Domain masih terkunci')
    expect(within(res).queryByRole('button', { name: 'Ajukan transfer' })).toBeNull()
  })
})

describe('Detail domain', () => {
  it('Kelola membuka daftar bagian, memilih DNS membuka halaman DNS dengan sub-sidebar', async () => {
    app('/domain')
    await screen.findByText('tokobatiksekar.com')
    await userEvent.click(screen.getByRole('button', { name: 'Kelola tokobatiksekar.com' }))
    const menu = await screen.findByRole('menu', { name: 'Kelola tokobatiksekar.com' })
    expect(within(menu).getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Informasi Kontak', 'DNS', 'Nameserver', 'Forwarding', 'Transfer Domain', 'Perpanjang Domain'])
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'DNS' }))
    expect(await screen.findByRole('heading', { name: 'Rekaman DNS' })).toBeInTheDocument()
    expect(screen.getByTestId('where')).toHaveTextContent('/domain/d1/dns')
    const nav = within(screen.getByRole('navigation', { name: 'Menu domain' }))
    expect(nav.getAllByRole('link').slice(0, 7).map((l) => l.textContent)).toEqual(['Kembali', 'Informasi Kontak', 'DNS', 'Nameserver', 'Forwarding', 'Transfer Domain', 'Perpanjang Domain'])
  })
  it('domain eksternal hanya punya DNS, Nameserver, dan Forwarding', async () => {
    app('/domain')
    await screen.findByText('tokoku.net')
    await userEvent.click(screen.getByRole('button', { name: 'Kelola tokoku.net' }))
    const menu = await screen.findByRole('menu', { name: 'Kelola tokoku.net' })
    expect(within(menu).getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['DNS', 'Nameserver', 'Forwarding'])
  })
  it('perpanjang domain membuat tagihan', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    const n = (await api.listInvoices()).length
    app('/domain/d1/perpanjang', { api })
    await screen.findByRole('heading', { name: 'Perpanjang domain' })
    const group = await screen.findByRole('radiogroup', { name: 'Lama perpanjangan' })
    expect(within(group).getAllByRole('radio')).toHaveLength(5)
    await userEvent.click(within(group).getByRole('radio', { name: /2 tahun/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Lanjut Perpanjang' }))
    await waitFor(async () => expect((await api.listInvoices()).length).toBe(n + 1))
    expect((await api.listInvoices())[0]).toMatchObject({ amount: 290000, status: 'belum-dibayar' })
  })
  it('informasi kontak disimpan', async () => {
    app('/domain/d1/kontak')
    await screen.findByRole('heading', { name: 'Informasi kontak' })
    await userEvent.click(screen.getByRole('button', { name: 'Simpan kontak' }))
    expect(await screen.findByText('Kontak domain disimpan')).toBeInTheDocument()
  })
  it('forwarding memeriksa alamat tujuan lalu menyimpannya', async () => {
    app('/domain/d1/forwarding')
    await screen.findByRole('heading', { name: 'Forwarding' })
    await userEvent.type(screen.getByLabelText('Alihkan ke'), 'tokoku')
    await userEvent.click(screen.getByRole('button', { name: 'Simpan forwarding' }))
    expect(screen.getByText('Isi alamat tujuan lengkap, contoh https://tokoku.com.')).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Alihkan ke'))
    await userEvent.type(screen.getByLabelText('Alihkan ke'), 'https://tokoku.com')
    await userEvent.click(screen.getByRole('button', { name: 'Simpan forwarding' }))
    expect(await screen.findByText(/sekarang dialihkan ke/)).toHaveTextContent('tokobatiksekar.com sekarang dialihkan ke https://tokoku.com')
  })
  it('transfer keluar: kode baru bisa dilihat setelah kunci dibuka', async () => {
    app('/domain/d1/transfer')
    await screen.findByRole('heading', { name: 'Transfer domain' })
    expect(screen.getByRole('button', { name: 'Tampilkan Kode Transfer' })).toBeDisabled()
    await userEvent.click(screen.getByRole('switch', { name: 'Kunci domain' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Tampilkan Kode Transfer' }))
    expect(await screen.findByText(/^JH-D1-/)).toBeInTheDocument()
  })
})

describe('Kelola DNS', () => {
  it('menambah rekaman dengan validasi per jenis, mengubah, dan menghapus dengan konfirmasi', async () => {
    app('/domain/d1/dns')
    await screen.findByRole('heading', { name: 'Rekaman DNS' })
    const before = screen.getAllByRole('row').length
    await userEvent.click(screen.getByRole('button', { name: 'Tambah rekaman' }))
    const dlg = await screen.findByRole('dialog', { name: 'Tambah rekaman DNS' })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan rekaman' }))
    expect(within(dlg).getByText('Isi nama dulu. Pakai @ untuk domain utama.')).toBeInTheDocument()
    await userEvent.type(within(dlg).getByLabelText('Nama'), 'shop')
    await userEvent.type(within(dlg).getByLabelText('Nilai'), 'bukan-ip')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan rekaman' }))
    expect(within(dlg).getByText('Isi alamat IPv4 yang valid, contoh 103.12.34.56.')).toBeInTheDocument()
    await userEvent.clear(within(dlg).getByLabelText('Nilai'))
    await userEvent.type(within(dlg).getByLabelText('Nilai'), '103.12.34.56')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan rekaman' }))
    expect(await screen.findByText('Rekaman A shop disimpan')).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByRole('row').length).toBe(before + 1))
    // ubah
    await userEvent.click(screen.getByRole('button', { name: 'Ubah rekaman A shop' }))
    const edit = await screen.findByRole('dialog', { name: 'Ubah rekaman DNS' })
    await userEvent.clear(within(edit).getByLabelText('Nilai'))
    await userEvent.type(within(edit).getByLabelText('Nilai'), '10.0.0.9')
    await userEvent.click(within(edit).getByRole('button', { name: 'Simpan rekaman' }))
    expect(await screen.findByText('10.0.0.9')).toBeInTheDocument()
    // hapus
    await userEvent.click(screen.getByRole('button', { name: 'Hapus rekaman A shop' }))
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Hapus rekaman' }))
    await waitFor(() => expect(screen.queryByText('10.0.0.9')).toBeNull())
  })
  it('Pakai pengaturan Jagoan Hosting memasang rekaman bawaan', async () => {
    app('/domain/d2/dns')
    await screen.findByRole('heading', { name: 'Rekaman DNS' })
    await userEvent.click(screen.getByRole('button', { name: 'Pakai pengaturan Jagoan Hosting' }))
    expect(await screen.findByText('Rekaman bawaan Jagoan Hosting dipasang')).toBeInTheDocument()
  })
})

describe('Nameserver dan domain luar', () => {
  it('nameserver sendiri: 2 sampai 4 isian', async () => {
    app('/domain/d1/nameserver')
    await screen.findByRole('heading', { name: 'Nameserver' })
    await userEvent.click(screen.getByRole('radio', { name: /Nameserver sendiri/ }))
    expect(screen.getAllByLabelText(/^Nameserver \d$/)).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Tambah nameserver' }))
    await userEvent.click(screen.getByRole('button', { name: 'Tambah nameserver' }))
    expect(screen.getAllByLabelText(/^Nameserver \d$/)).toHaveLength(4)
    expect(screen.queryByRole('button', { name: 'Tambah nameserver' })).toBeNull()
  })
  it('domain luar: cek pertama masih menunggu, cek kedua aktif', async () => {
    app('/domain/d4/nameserver')
    await screen.findByRole('heading', { name: 'Nameserver' })
    await userEvent.click(screen.getByRole('button', { name: 'Cek sekarang' }))
    expect(await screen.findByText('Nameserver belum mengarah ke Jagoan Hosting')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cek sekarang' }))
    expect(await screen.findByText('Nameserver sudah aktif')).toBeInTheDocument()
  })
})

describe('Early renewal domain', () => {
  it('Early renewal domain mengisi pesan chat', async () => {
    app('/domain/early-renewal')
    const row = await screen.findByRole('row', { name: /tokobatiksekar\.com/ })
    expect(row).toHaveTextContent(/Sisa \d+ hari/)
    await userEvent.click(within(row).getByRole('button', { name: /Ajukan lewat support/ }))
    const chat = await screen.findByRole('dialog', { name: 'Chat dengan CS' })
    expect((within(chat).getByLabelText('Tulis pesan') as HTMLInputElement).value).toContain('early renewal tokobatiksekar.com')
  })
})
