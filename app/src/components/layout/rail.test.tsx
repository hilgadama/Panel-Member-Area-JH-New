import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test/render'
import { AppShell } from './AppShell'

const rail = (route = '/hosting/h1/aplikasi') => renderApp(<AppShell crumbs={[{ label: 'Hosting' }]} subnav={<nav aria-label="Menu hosting">kedua</nav>}>isi</AppShell>, { route })
const menu = () => screen.getByRole('navigation', { name: 'Menu utama' })

describe('rail ringkas dengan flyout', () => {
  it('ikon grup adalah tombol berpopup, dan node tanpa anak tetap tautan ber-title', () => {
    rail()
    expect(within(menu()).getByRole('button', { name: 'Domain' })).toHaveAttribute('aria-haspopup', 'menu')
    expect(within(menu()).getByRole('button', { name: 'Domain' })).toHaveAttribute('aria-expanded', 'false')
    expect(within(menu()).getByRole('link', { name: 'Addon' })).toHaveAttribute('title', 'Addon')
    expect(within(menu()).queryByRole('group', { name: 'Domain' })).toBeNull()
  })

  it('Enter membuka flyout berisi anak menu, Esc menutup dan fokus kembali ke ikon', async () => {
    rail()
    const trigger = within(menu()).getByRole('button', { name: 'Domain' })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    const flyout = screen.getByRole('menu', { name: 'Domain' })
    expect(within(flyout).getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Domain saya', 'Cari domain', 'Transfer', 'DNS'])
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu', { name: 'Domain' })).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('memilih anak menavigasi dan menutup flyout', async () => {
    rail()
    fireEvent.click(within(menu()).getByRole('button', { name: 'Domain' }))
    fireEvent.click(within(screen.getByRole('menu', { name: 'Domain' })).getByRole('menuitem', { name: 'Transfer' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/domain/transfer')
    expect(screen.queryByRole('menu', { name: 'Domain' })).toBeNull()
  })
})

describe('rail ringkas membuka sementara saat kursor di atasnya', () => {
  it('hover membuka lebar (tampil teks menu), kursor keluar meringkas lagi', async () => {
    rail()
    const aside = menu().closest('aside')!
    expect(aside).toHaveAttribute('data-collapsed', 'true')
    await userEvent.hover(menu())
    expect(aside).toHaveAttribute('data-collapsed', 'false')
    await userEvent.unhover(menu())
    expect(aside).toHaveAttribute('data-collapsed', 'true')
  })
})

describe('menu HP', () => {
  it('tombol Menu membuka daftar grup beserta anaknya, dan memilih anak menavigasi lalu menutup', async () => {
    renderApp(<AppShell crumbs={[{ label: 'Beranda' }]}>isi</AppShell>)
    const bottom = screen.getByRole('navigation', { name: 'Navigasi bawah' })
    expect(within(bottom).getByRole('link', { name: /Tagihan/ })).toHaveAttribute('href', '/akun/tagihan')
    await userEvent.click(within(bottom).getByRole('button', { name: 'Menu' }))
    const dlg = screen.getByRole('dialog', { name: 'Menu' })
    await userEvent.click(within(dlg).getByRole('link', { name: 'Transfer' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/domain/transfer')
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  })
})
