import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

async function buka() {
  renderApp(<AppRoutes />, { route: '/hosting/daftar' })
  return screen.findByRole('table', { name: 'Hosting aktif' })
}
/** Domain tiap baris sesuai urutan tampil. */
const domain = (tabel: HTMLElement) => within(tabel).queryAllByRole('link', { name: /^Kelola hosting / }).map((l) => l.getAttribute('aria-label')!.replace('Kelola hosting ', ''))

describe('Daftar hosting', () => {
  it('urutan awal: berlaku paling dekat dulu, lalu bisa dibalik dari judul kolom', async () => {
    const tabel = await buka()
    expect(domain(tabel)).toEqual(['rumahkopisekar.id', 'tokobatiksekar.com', 'tokoku.net'])
    expect(within(tabel).getByRole('columnheader', { name: 'Berlaku sampai' })).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(within(tabel).getByRole('button', { name: 'Berlaku sampai' }))
    expect(domain(tabel)).toEqual(['tokoku.net', 'tokobatiksekar.com', 'rumahkopisekar.id'])
    await userEvent.click(within(tabel).getByRole('button', { name: 'Domain' }))
    expect(domain(tabel)).toEqual(['rumahkopisekar.id', 'tokobatiksekar.com', 'tokoku.net'])
  })
  it('search dan status menyaring baris, dengan pesan kalau tidak ada yang cocok', async () => {
    const tabel = await buka()
    const cari = screen.getByRole('searchbox', { name: 'Cari hosting' })
    await userEvent.type(cari, 'superstar')
    expect(domain(tabel)).toEqual(['tokobatiksekar.com'])
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Filter status hosting' }), 'akan-terminated')
    expect(domain(tabel)).toEqual([])
    expect(within(tabel).getByText(/Tidak ada hosting yang cocok/)).toBeInTheDocument()
    await userEvent.clear(cari)
    expect(domain(tabel)).toEqual(['rumahkopisekar.id'])
  })
  it('dropdown Urutkan untuk tampilan kartu', async () => {
    const tabel = await buka()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Urutkan hosting' }), 'Domain Z–A')
    expect(domain(tabel)).toEqual(['tokoku.net', 'tokobatiksekar.com', 'rumahkopisekar.id'])
  })
})
