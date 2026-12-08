import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })

describe('VPS', () => {
  it('Server saya kosong mengajak ke produk VPS', async () => {
    app('/vps', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Server saya' })).toBeInTheDocument()
    expect((await screen.findAllByRole('link', { name: 'Lihat produk VPS' }))[0]).toHaveAttribute('href', '/vps/produk')
  })
  it('Produk VPS: tiga jenis, lalu tiga harga per jenis', async () => {
    app('/vps/produk')
    await screen.findByRole('heading', { name: 'Produk VPS' })
    for (const n of ['Cloud VPS KVM', 'VPS Managed', 'VPS Windows']) expect(screen.getByRole('button', { name: new RegExp(n) })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /VPS Managed/ }))
    const plans = screen.getAllByRole('link', { name: 'Pilih paket' })
    expect(plans).toHaveLength(3)
    plans.forEach((p) => expect(p).toHaveAttribute('href', '/pesan'))
  })
})

describe('Email dan Addon', () => {
  it('Addon: sembilan kartu, chip kategori menyaring', async () => {
    app('/addon')
    await screen.findByRole('heading', { name: 'Addon' })
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(9)
    cards.forEach((c) => expect(within(c).getByRole('link', { name: 'Pesan' })).toHaveAttribute('href', '/pesan'))
    await userEvent.click(screen.getByRole('button', { name: /^Keamanan/ }))
    const list = screen.getAllByRole('article')
    expect(list.length).toBeGreaterThan(0)
    expect(list.length).toBeLessThan(9)
    list.forEach((a) => expect(within(a).getByText('Keamanan')).toBeInTheDocument())
  })
})
