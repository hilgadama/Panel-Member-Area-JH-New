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
    await screen.findByRole('heading', { name: 'Daftar domain' })
    await userEvent.type(screen.getByLabelText('Nama domain'), 'tokobatiksekar')
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }))
    const boxes = await screen.findAllByRole('checkbox')
    expect(boxes.map((b) => b.getAttribute('aria-label'))).toEqual(['tokobatiksekar.com', 'tokobatiksekar.id', 'tokobatiksekar.co.id', 'tokobatiksekar.net', 'tokobatiksekar.my.id'])
    expect(screen.queryByRole('link', { name: 'Lanjut ke pemesanan' })).toBeNull()
    await userEvent.click(boxes[0])
    await userEvent.click(boxes[1])
    expect(screen.getByText('2 domain dipilih')).toBeInTheDocument()
    expect(screen.getByText('Rp 400.000')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lanjut ke pemesanan' })).toHaveAttribute('href', '/pesan')
  })
  it('ekstensi yang sudah dipakai tidak bisa dipilih', async () => {
    app('/domain/daftar')
    await screen.findByRole('heading', { name: 'Daftar domain' })
    await userEvent.type(screen.getByLabelText('Nama domain'), 'google')
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }))
    const com = await screen.findByRole('checkbox', { name: 'google.com' })
    expect(com).toBeDisabled()
    expect(screen.getAllByText('Sudah dipakai').length).toBeGreaterThan(0)
    expect(screen.getByRole('checkbox', { name: 'google.net' })).toBeEnabled()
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
  it('gagal: domain terkunci menampilkan langkah perbaikan dan tidak bisa diajukan', async () => {
    app('/domain/transfer')
    await fill('terkunci.com')
    const res = await screen.findByRole('region', { name: 'Hasil cek transfer' })
    expect(res).toHaveTextContent('Domain masih terkunci')
    expect(within(res).queryByRole('button', { name: 'Ajukan transfer' })).toBeNull()
  })
})

describe('Detail domain', () => {
  it('daftar mengarah ke detail, tab berpindah antara Ringkasan, DNS, Nameserver, Pengaturan', async () => {
    app('/domain')
    await screen.findByText('tokobatiksekar.com')
    await userEvent.click(screen.getByRole('link', { name: 'Kelola tokobatiksekar.com' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'tokobatiksekar.com' })).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('tab', { name: 'DNS' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/domain/d1/dns')
    expect(await screen.findByRole('heading', { name: 'Rekaman DNS' })).toBeInTheDocument()
  })
  it('perpanjang domain membuat tagihan', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    const n = (await api.listInvoices()).length
    app('/domain/d1', { api })
    await screen.findByRole('heading', { level: 1, name: 'tokobatiksekar.com' })
    await userEvent.click(await screen.findByRole('button', { name: 'Perpanjang' }))
    const dlg = await screen.findByRole('dialog')
    expect(within(dlg).getAllByRole('radio')).toHaveLength(5)
    await userEvent.click(within(dlg).getByRole('radio', { name: /2 tahun/ }))
    await userEvent.click(within(dlg).getByRole('button', { name: 'Lanjut perpanjang' }))
    await waitFor(async () => expect((await api.listInvoices()).length).toBe(n + 1))
    expect((await api.listInvoices())[0]).toMatchObject({ amount: 290000, status: 'belum-dibayar' })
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

describe('Pengaturan domain dan Early renewal', () => {
  it('kunci domain dan perpanjang otomatis bisa diubah', async () => {
    app('/domain/d1/pengaturan')
    await screen.findByRole('heading', { name: 'Pengaturan domain' })
    await userEvent.click(screen.getByRole('switch', { name: 'Kunci domain' }))
    expect(await screen.findByText('Kunci domain dinonaktifkan')).toBeInTheDocument()
  })
  it('Early renewal domain mengisi pesan chat', async () => {
    app('/domain/early-renewal')
    expect(await screen.findByRole('tab', { name: 'Early renewal', selected: true })).toBeInTheDocument()
    const row = await screen.findByRole('row', { name: /tokobatiksekar\.com/ })
    expect(row).toHaveTextContent(/Sisa \d+ hari/)
    await userEvent.click(within(row).getByRole('button', { name: /Ajukan lewat support/ }))
    const chat = await screen.findByRole('dialog', { name: 'Chat dengan CS' })
    expect((within(chat).getByLabelText('Tulis pesan') as HTMLInputElement).value).toContain('early renewal tokobatiksekar.com')
  })
})
