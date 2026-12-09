import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

describe('Website Builder', () => {
  it('belum punya layanan: kartu harga', async () => {
    renderApp(<AppRoutes />, { route: '/website/builder', scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Kamu belum punya Website Builder' })).toBeInTheDocument()
    for (const p of ['Builder Starter', 'Builder Pro', 'Builder Bisnis']) expect(screen.getByRole('heading', { name: p })).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
  })
  it('sudah punya: daftar builder dan pasang domain', async () => {
    renderApp(<AppRoutes />, { route: '/website/builder', scenario: 'aktif' })
    const list = await screen.findByRole('table', { name: 'Daftar Website Builder' })
    expect(within(list).getByText('batiksekar.id')).toBeInTheDocument()
    expect(within(list).getByText('Belum dipasang')).toBeInTheDocument()
    await userEvent.click(within(list).getByRole('button', { name: 'Pasang Domain' }))
    const dlg = await screen.findByRole('dialog', { name: 'Pasang domain ke Builder Starter' })
    await userEvent.click(within(dlg).getByRole('radio', { name: /Subdomain gratis/ }))
    await userEvent.type(within(dlg).getByLabelText('Nama subdomain'), 'kopisekar')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Pasang Domain' }))
    expect(await within(list).findByText('kopisekar.jagoanbuilder.id')).toBeInTheDocument()
    await within(list).findByText('Memasang domain')
    await waitFor(() => expect(within(list).getAllByText('Aktif')).toHaveLength(2), { timeout: 3000 })
    expect(within(list).getAllByRole('button', { name: /Buka Editor/ })).toHaveLength(2)
  })
})
