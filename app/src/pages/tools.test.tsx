import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string) => renderApp(<AppRoutes />, { route })

describe('Hosting: Migrasi dan Perpanjang', () => {
  it('Migrasi hosting adalah halamannya sendiri dan memvalidasi isian', async () => {
    app('/hosting/migrasi')
    expect(await screen.findByRole('heading', { name: 'Migrasi hosting' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Minta migrasi' }))
    const dlg = await screen.findByRole('dialog', { name: 'Minta migrasi' })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Kirim permintaan' }))
    expect(within(dlg).getByText('Isi alamat website lama dulu.')).toBeInTheDocument()
    await userEvent.type(within(dlg).getByLabelText('Alamat website lama'), 'tokolama.com')
    await userEvent.type(within(dlg).getByLabelText('Username cPanel lama'), 'tokolama')
    await userEvent.type(within(dlg).getByLabelText('Password cPanel lama'), 'contoh-sandi')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Kirim permintaan' }))
    expect(await screen.findByText('Permintaan migrasi dikirim')).toBeInTheDocument()
  })
  it('Perpanjang mendaftar tiga hosting dan membuka dialog durasi', async () => {
    app('/hosting/perpanjang')
    expect(await screen.findByRole('heading', { name: 'Perpanjang hosting' })).toBeInTheDocument()
    const buttons = screen.getAllByRole('button', { name: /^Perpanjang/ })
    expect(buttons).toHaveLength(3)
    await userEvent.click(buttons[0])
    const dlg = await screen.findByRole('dialog')
    expect(within(dlg).getAllByRole('radio').length).toBeGreaterThanOrEqual(3)
    await userEvent.click(within(dlg).getByRole('button', { name: 'Lanjut perpanjang' }))
    expect(await screen.findByText(/Perpanjangan .* dibuat/)).toBeInTheDocument()
  })
})

describe('Domain: Daftar, Transfer, Eksternal, Early renewal', () => {
  it('/domain/eksternal diarahkan ke daftar domain', async () => {
    app('/domain/eksternal')
    expect(await screen.findByRole('table', { name: 'Domain' })).toBeInTheDocument()
  })
})
