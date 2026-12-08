import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test/render'
import { AppShell } from './AppShell'

const shell = (route = '/') => renderApp(<AppShell crumbs={[{ label: 'Beranda' }]}>isi</AppShell>, { route })
const nav = () => screen.getByRole('navigation', { name: 'Menu utama' })
const group = (name: string) => within(nav()).getByRole('button', { name: new RegExp(`^${name}`) })

describe('sidebar bersubmenu', () => {
  it('induk berpanah adalah tombol ber-aria-expanded dan anaknya tersembunyi saat tertutup', () => {
    shell('/')
    expect(group('Website dan Aplikasi')).toHaveAttribute('aria-expanded', 'false')
    expect(within(nav()).queryByRole('link', { name: 'Migrasi' })).toBeNull()
  })

  it('membuka rute anak langsung membuka grupnya dan menandai anaknya aktif', () => {
    shell('/domain/transfer')
    expect(group('Domain')).toHaveAttribute('aria-expanded', 'true')
    expect(within(nav()).getByRole('link', { name: 'Transfer' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav()).getByRole('link', { name: 'Cari domain' })).not.toHaveAttribute('aria-current')
  })

  it('hanya satu grup terbuka pada satu waktu', async () => {
    shell('/domain')
    await userEvent.click(group('Website dan Aplikasi'))
    expect(group('Website dan Aplikasi')).toHaveAttribute('aria-expanded', 'true')
    expect(group('Domain')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('where')).toHaveTextContent('/hosting')
    expect(within(nav()).getByRole('link', { name: 'Migrasi' })).toHaveAttribute('href', '/hosting/migrasi')
  })

  it('mengklik menu utama membuka halamannya; klik lagi di halaman itu menutup dropdown', async () => {
    shell('/')
    await userEvent.click(group('Domain'))
    expect(screen.getByTestId('where')).toHaveTextContent('/domain')
    expect(group('Domain')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(group('Domain'))
    expect(group('Domain')).toHaveAttribute('aria-expanded', 'false')
  })

  it('Enter membuka grup dan ArrowDown memindahkan fokus ke item berikutnya', async () => {
    shell('/')
    group('Website dan Aplikasi').focus()
    await userEvent.keyboard('{Enter}')
    expect(group('Website dan Aplikasi')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{ArrowDown}')
    expect(within(nav()).getByRole('link', { name: 'Website Siap Pakai' })).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(group('Website dan Aplikasi')).toHaveFocus()
  })

  it('Beranda, VPS, Email, Addon, dan Integrasi adalah tautan langsung', () => {
    shell('/')
    expect(within(nav()).getByRole('link', { name: 'Beranda' })).toHaveAttribute('href', '/')
    expect(within(nav()).getByRole('link', { name: /^VPS/ })).toHaveAttribute('href', '/vps')
    expect(within(nav()).getByRole('link', { name: /^Email/ })).toHaveAttribute('href', '/email')
    expect(within(nav()).getByRole('link', { name: 'Addon' })).toHaveAttribute('href', '/addon')
    expect(within(nav()).getByRole('link', { name: 'Integrasi' })).toHaveAttribute('href', '/integrasi')
  })

  it('tidak ada label Lainnya dan menu Support; Integrasi tepat di bawah Addon', () => {
    shell('/')
    expect(within(nav()).queryByText('Lainnya')).toBeNull()
    expect(within(nav()).queryByRole('button', { name: 'Support' })).toBeNull()
    const links = within(nav()).getAllByRole('link').map((l) => l.textContent)
    expect(links.indexOf('Integrasi')).toBe(links.indexOf('Addon') + 1)
  })

  it('tidak ada tombol Pesan layanan dan tidak ada angka jumlah di menu', async () => {
    shell('/')
    expect(within(nav().closest('aside')!).queryByRole('link', { name: /Pesan layanan/ })).toBeNull()
    await screen.findByRole('button', { name: 'Website dan Aplikasi' })
    await new Promise((r) => setTimeout(r, 20))
    expect(within(nav()).queryByText(/^\d+$/)).toBeNull()
  })
})
