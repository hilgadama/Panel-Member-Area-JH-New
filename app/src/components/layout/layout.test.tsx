import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useApiContext } from '../../api/ApiProvider'
import { renderApp } from '../../test/render'
import { AppShell } from './AppShell'
import { ChatWidget } from './ChatWidget'
import { ThemeSwitch } from './ThemeSwitch'

const crumbs = [{ label: 'Ringkasan' }]

describe('AppShell: sidebar', () => {
  it('terbuka tanpa menu kedua, dan meringkas otomatis bila ada menu kedua', () => {
    const a = renderApp(<AppShell crumbs={crumbs}>isi</AppShell>)
    expect(a.container.querySelector('aside')).toHaveAttribute('data-collapsed', 'false')
    a.unmount()
    const b = renderApp(<AppShell crumbs={crumbs} subnav={<nav aria-label="Menu hosting">menu kedua</nav>}>isi</AppShell>)
    expect(b.container.querySelector('aside')).toHaveAttribute('data-collapsed', 'true')
    expect(screen.getByRole('navigation', { name: 'Menu hosting' })).toBeInTheDocument()
  })
  it('tombol ringkas membalik keadaan, termasuk saat ada menu kedua', async () => {
    const { container } = renderApp(<AppShell crumbs={crumbs} subnav={<nav>menu kedua</nav>}>isi</AppShell>)
    const aside = container.querySelector('aside')!
    await userEvent.click(screen.getByRole('button', { name: /sidebar/i }))
    expect(aside).toHaveAttribute('data-collapsed', 'false')
    await userEvent.click(screen.getByRole('button', { name: /sidebar/i }))
    expect(aside).toHaveAttribute('data-collapsed', 'true')
  })
  it('menu utama punya tautan ke tiap halaman dan menandai halaman aktif', () => {
    renderApp(<AppShell crumbs={crumbs}>isi</AppShell>, { route: '/domain' })
    const nav = screen.getByRole('navigation', { name: 'Menu utama' })
    expect(within(nav).getByRole('link', { name: /Domain/ })).toHaveAttribute('href', '/domain')
    expect(within(nav).getByRole('link', { name: /Domain/ })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: /Tagihan/ })).toHaveAttribute('href', '/tagihan')
  })
  it('tidak punya tombol Pesan layanan di sidebar', () => {
    renderApp(<AppShell crumbs={crumbs}>isi</AppShell>)
    const nav = screen.getByRole('navigation', { name: 'Menu utama' })
    expect(within(nav.closest('aside')!).queryByRole('link', { name: /Pesan layanan/ })).toBeNull()
  })
  it('menampilkan jumlah tagihan belum dibayar di menu Tagihan', async () => {
    renderApp(<AppShell crumbs={crumbs}>isi</AppShell>)
    const link = within(screen.getByRole('navigation', { name: 'Menu utama' })).getByRole('link', { name: /Tagihan/ })
    expect(await within(link).findByText('3')).toBeInTheDocument()
  })
})

describe('AppShell: pencarian dan menu akun', () => {
  it('Ctrl+K membuka pencarian, mengetik menyaring, Enter membuka halaman', async () => {
    renderApp(<AppShell crumbs={crumbs}>isi</AppShell>)
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
    const box = await screen.findByRole('combobox', { name: 'Cari layanan, domain, atau menu' })
    await userEvent.type(box, 'tagih')
    expect(screen.getByRole('option', { name: /Tagihan/ })).toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByTestId('where')).toHaveTextContent('/tagihan')
  })
  it('menu akun berisi Keluar dan pilihan contoh data yang mengganti skenario', async () => {
    function Probe() { return <span data-testid="sc">{useApiContext().scenario}</span> }
    renderApp(<><AppShell crumbs={crumbs}>isi</AppShell><Probe /></>)
    await userEvent.click(screen.getByRole('button', { name: /Menu akun/ }))
    expect(screen.getByRole('menuitem', { name: 'Keluar' })).toHaveAttribute('href', '/masuk')
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Belum punya layanan' }))
    expect(screen.getByTestId('sc')).toHaveTextContent('baru')
  })
})

describe('ChatWidget', () => {
  it('membuka panel, mengirim pesan, mendapat balasan, dan menutup', async () => {
    renderApp(<ChatWidget />)
    await userEvent.click(screen.getByRole('button', { name: 'Chat dengan CS, sedang online' }))
    const dlg = screen.getByRole('dialog', { name: 'Chat dengan CS' })
    await userEvent.type(within(dlg).getByLabelText('Tulis pesan'), 'Domain saya belum aktif{Enter}')
    expect(within(dlg).getByText('Domain saya belum aktif')).toBeInTheDocument()
    expect(await within(dlg).findByText(/tim kami segera membalas/i, undefined, { timeout: 3000 })).toBeInTheDocument()
    await userEvent.click(within(dlg).getByRole('button', { name: 'Tutup chat' }))
    expect(screen.queryByRole('dialog', { name: 'Chat dengan CS' })).toBeNull()
  })
})

describe('ThemeSwitch', () => {
  it('memilih Gelap memasang data-theme dan menandai tombolnya', async () => {
    renderApp(<ThemeSwitch />)
    await userEvent.click(screen.getByRole('button', { name: 'Gelap' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(screen.getByRole('button', { name: 'Gelap' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Auto, ikut sistem' })).toHaveAttribute('aria-pressed', 'false')
  })
})
