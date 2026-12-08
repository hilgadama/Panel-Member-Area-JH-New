import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createMockApi } from '../api/mockApi'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })
const status = () => screen.getByLabelText('Status server')

describe('Server saya', () => {
  it('mendaftar server dengan status, IP, dan tautan ke detail', async () => {
    app('/vps')
    expect(await screen.findByRole('heading', { name: 'Server saya' })).toBeInTheDocument()
    const a = await screen.findByRole('row', { name: /web-prod/ })
    expect(a).toHaveTextContent('Berjalan')
    expect(a).toHaveTextContent('103.28.14.21')
    expect(screen.getByRole('row', { name: /kantor-win/ })).toHaveTextContent('Mati')
    expect(screen.getByRole('link', { name: 'Kelola server web-prod' })).toHaveAttribute('href', '/vps/v1')
  })
  it('tanpa server menampilkan keadaan kosong', async () => {
    app('/vps', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Belum ada server' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Lihat produk VPS' })[0]).toHaveAttribute('href', '/vps/produk')
  })
})

describe('Kontrol daya', () => {
  it('Matikan meminta konfirmasi lalu server mati; Nyalakan membuatnya berjalan', async () => {
    app('/vps/v1')
    await screen.findByRole('heading', { level: 1, name: 'web-prod' })
    expect(status()).toHaveTextContent('Berjalan')
    await userEvent.click(screen.getByRole('button', { name: 'Matikan' }))
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Matikan' }))
    await waitFor(() => expect(status()).toHaveTextContent('Mati'))
    await userEvent.click(screen.getByRole('button', { name: 'Nyalakan' }))
    await waitFor(() => expect(status()).toHaveTextContent('Berjalan'))
  })
  it('daya melewati keadaan antara', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    const done = api.vpsPower('v1', 'stop')
    expect((await api.getVpsServer('v1')).status).toBe('mematikan')
    await done
    await waitFor(async () => expect((await api.getVpsServer('v1')).status).toBe('mati'))
  })
})

describe('Konsol dan SSH', () => {
  it('Linux: perintah SSH, kunci SSH, dan reset kata sandi root sekali tampil', async () => {
    app('/vps/v1/konsol')
    expect(await screen.findByText('ssh root@103.28.14.21')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Salin perintah' }))
    expect(await screen.findByText('Perintah SSH disalin')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tambah kunci SSH' }))
    const dlg = await screen.findByRole('dialog', { name: 'Tambah kunci SSH' })
    await userEvent.type(within(dlg).getByLabelText('Nama kunci'), 'laptop')
    await userEvent.type(within(dlg).getByLabelText('Kunci publik'), 'bukan-kunci')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan kunci' }))
    expect(within(dlg).getByText('Kunci publik harus diawali ssh-, contoh ssh-ed25519 AAAA…')).toBeInTheDocument()
    await userEvent.clear(within(dlg).getByLabelText('Kunci publik'))
    await userEvent.type(within(dlg).getByLabelText('Kunci publik'), 'ssh-ed25519 AAAAC3Nza')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan kunci' }))
    const row = await screen.findByRole('row', { name: /laptop/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Hapus kunci laptop' }))
    await waitFor(() => expect(screen.queryByRole('row', { name: /laptop/ })).toBeNull())
    await userEvent.click(screen.getByRole('button', { name: 'Reset kata sandi root' }))
    const pw = await screen.findByRole('dialog', { name: 'Kata sandi root baru' })
    expect(within(pw).getByTestId('root-password').textContent).toMatch(/\S{12,}/)
    await userEvent.click(within(pw).getByRole('button', { name: 'Selesai' }))
    expect(screen.queryByTestId('root-password')).toBeNull()
  })
  it('Windows: Remote Desktop sebagai ganti SSH', async () => {
    app('/vps/v2/konsol')
    expect(await screen.findByRole('heading', { name: 'Remote Desktop' })).toBeInTheDocument()
    expect(screen.queryByText(/ssh root@/)).toBeNull()
  })
})

describe('Snapshot', () => {
  it('batas 3: ambil sampai penuh, tombol nonaktif, hapus membukanya lagi', async () => {
    app('/vps/v1/snapshot')
    await screen.findByRole('heading', { name: 'Snapshot' })
    const before = (await screen.findAllByRole('row')).length
    await userEvent.click(screen.getByRole('button', { name: 'Ambil snapshot' }))
    expect(await screen.findByText('Snapshot dibuat')).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByRole('row').length).toBe(before + 1))
    expect(screen.getByRole('button', { name: 'Ambil snapshot' })).toBeDisabled()
    expect(screen.getByText(/Batas 3 snapshot tercapai/)).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: /^Pulihkan snapshot/ })[0])
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Pulihkan' }))
    expect(await screen.findByText('Snapshot dipulihkan')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: /^Hapus snapshot/ })[0])
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Hapus snapshot' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Ambil snapshot' })).toBeEnabled())
  })
})

describe('Firewall', () => {
  it('preset, validasi, tambah, ubah, hapus', async () => {
    app('/vps/v2/firewall')
    await screen.findByRole('heading', { name: 'Firewall' })
    const before = (await screen.findAllByRole('row')).length
    await userEvent.click(screen.getByRole('button', { name: 'Web (80, 443)' }))
    expect(await screen.findByText('Preset Web ditambahkan')).toBeInTheDocument()
    await waitFor(() => expect(screen.getAllByRole('row').length).toBe(before + 2))
    await userEvent.click(screen.getByRole('button', { name: 'Tambah aturan' }))
    const dlg = await screen.findByRole('dialog', { name: 'Tambah aturan firewall' })
    await userEvent.clear(within(dlg).getByLabelText('Port'))
    await userEvent.type(within(dlg).getByLabelText('Port'), '70000')
    await userEvent.clear(within(dlg).getByLabelText('Sumber'))
    await userEvent.type(within(dlg).getByLabelText('Sumber'), 'siapa-saja')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan aturan' }))
    expect(within(dlg).getByText('Port harus angka 1 sampai 65535.')).toBeInTheDocument()
    expect(within(dlg).getByText('Isi sumber berupa IP atau CIDR, contoh 203.0.113.0/24.')).toBeInTheDocument()
    await userEvent.clear(within(dlg).getByLabelText('Port'))
    await userEvent.type(within(dlg).getByLabelText('Port'), '8080')
    await userEvent.clear(within(dlg).getByLabelText('Sumber'))
    await userEvent.type(within(dlg).getByLabelText('Sumber'), '203.0.113.0/24')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan aturan' }))
    const row = await screen.findByRole('row', { name: /8080/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Hapus aturan TCP 8080' }))
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Hapus aturan' }))
    await waitFor(() => expect(screen.queryByRole('row', { name: /8080/ })).toBeNull())
  })
})

describe('Jaringan', () => {
  it('domain forward menambah rekaman A di DNS domain', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    app('/vps/v1/jaringan', { api })
    await screen.findByRole('heading', { name: 'Domain forward' })
    await userEvent.selectOptions(await screen.findByLabelText('Domain'), 'tokobatiksekar.com')
    await userEvent.click(screen.getByRole('button', { name: 'Arahkan domain' }))
    expect(await screen.findByText('tokobatiksekar.com diarahkan ke 103.28.14.21')).toBeInTheDocument()
    const a = (await api.listDns('d1')).find((r) => r.type === 'A' && r.name === '@')
    expect(a?.value).toBe('103.28.14.21')
  })
})

describe('Pengaturan server', () => {
  it('pasang ulang OS meminta nama server', async () => {
    app('/vps/v1/pengaturan')
    await screen.findByRole('heading', { name: 'Pasang ulang OS' })
    await userEvent.click(screen.getByRole('button', { name: 'Pasang ulang OS' }))
    const dlg = await screen.findByRole('dialog', { name: 'Pasang ulang OS?' })
    const go = within(dlg).getByRole('button', { name: 'Pasang ulang' })
    expect(go).toBeDisabled()
    await userEvent.type(within(dlg).getByLabelText('Nama server'), 'web-prod')
    expect(go).toBeEnabled()
    await userEvent.click(go)
    expect(await screen.findByText('Pemasangan ulang dimulai')).toBeInTheDocument()
  })
  it('ubah paket menampilkan selisih harga hanya dalam jenis yang sama', async () => {
    app('/vps/v1/pengaturan')
    const sel = await screen.findByLabelText('Paket baru')
    expect(within(sel).getAllByRole('option').map((o) => o.textContent)).toEqual(expect.arrayContaining(['KVM 1', 'KVM 2', 'KVM 4']))
    expect(within(sel).queryByRole('option', { name: /Windows/ })).toBeNull()
    await userEvent.selectOptions(sel, 'KVM 4')
    expect(screen.getByText(/\+Rp 160\.000\/bln/)).toBeInTheDocument()
  })
})

describe('Perpanjang VPS', () => {
  it('membuat tagihan sesuai durasi', async () => {
    const api = createMockApi('aktif', { delay: 0 })
    const n = (await api.listInvoices()).length
    app('/vps/v1', { api })
    await userEvent.click(await screen.findByRole('button', { name: 'Perpanjang' }))
    const dlg = await screen.findByRole('dialog')
    await userEvent.click(within(dlg).getByRole('radio', { name: /2 tahun/ }))
    await userEvent.click(within(dlg).getByRole('button', { name: 'Lanjut perpanjang' }))
    await waitFor(async () => expect((await api.listInvoices()).length).toBe(n + 1))
    expect((await api.listInvoices())[0]).toMatchObject({ amount: 3960000 })
  })
})
