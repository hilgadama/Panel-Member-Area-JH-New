import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const app = (route: string, opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route, ...opts })
const main = () => within(screen.getByRole('main'))
const lists = () => Array.from(document.querySelectorAll<HTMLElement>('main [data-view]'))
const dataRows = () => lists().flatMap((l) => within(l).getAllByRole('listitem'))

describe('Website dan Aplikasi: halaman utama', () => {
  it('judul besar ada di halaman dengan Beli hosting baru di pojok kanannya, tanpa deskripsi', async () => {
    app('/hosting')
    const h1 = await screen.findByRole('heading', { name: 'Website dan Aplikasi' })
    expect(main().getByRole('heading', { name: 'Website dan Aplikasi' })).toBe(h1)
    expect(h1).not.toHaveClass('sr-only')
    expect(screen.queryByText(/Hosting yang kamu beli beserta website/)).toBeNull()
    const buy = main().getByRole('link', { name: 'Beli hosting baru' })
    expect(buy).toHaveAttribute('href', '/hosting/beli')
    expect(buy).toHaveAttribute('data-variant', 'secondary')
    expect(h1.parentElement?.parentElement).toContainElement(buy)
  })
  it('hosting menampilkan jatuh tempo, tanpa harga, resource, dan lencana Aktif', async () => {
    app('/hosting')
    const first = (await main().findAllByRole('button', { expanded: true }))[0]
    expect(main().queryByText('Masa aktif tersisa: 15 hari')).toBeNull()
    expect(main().queryByRole('progressbar')).toBeNull()
    expect(main().queryByText(/\/bln/)).toBeNull()
    expect(within(first.parentElement!).queryByText('Aktif')).toBeNull()
    expect(main().getByText(/Berakhir dalam 2 hari/)).toBeInTheDocument()
  })
  it('baris hosting menampilkan nama layanan, paket, dan jumlah website, bukan domain', async () => {
    app('/hosting')
    const first = (await main().findAllByRole('button', { expanded: true }))[0]
    expect(first).toHaveTextContent('Hosting Toko Batik')
    expect(first).toHaveTextContent('Paket Superstar')
    expect(first).toHaveTextContent('13 website')
    expect(first.textContent).not.toMatch(/\.com/)
  })
  it('toolbar hanya berisi cari dan tampilan; Buat website (prioritas utama) ada di kartu hosting di samping Kelola', async () => {
    app('/hosting')
    const first = (await main().findAllByRole('button', { expanded: true }))[0]
    const search = main().getByRole('searchbox', { name: 'Cari website' })
    expect(main().getByRole('button', { name: 'Daftar' })).toHaveAttribute('aria-pressed', 'true')
    expect(search.closest('div.mb-4')).not.toHaveTextContent('Buat website')
    const create = main().getByRole('button', { name: 'Buat website di Hosting Toko Batik' })
    expect(create).toHaveAttribute('data-variant', 'primary')
    expect(create.parentElement?.parentElement).toBe(first.parentElement)
    expect(main().getByRole('link', { name: 'Detail Hosting Hosting Toko Batik' }).parentElement).toBe(first.parentElement)
    expect(main().queryByRole('table')).toBeNull()
    expect(document.querySelectorAll('main [data-variant="primary"]:not([data-repeat])')).toHaveLength(0)
  })
  it('cari menyaring website dan menyembunyikan hosting tanpa hasil', async () => {
    app('/hosting')
    await main().findAllByRole('button', { expanded: true })
    await userEvent.type(main().getByRole('searchbox', { name: 'Cari website' }), 'blog')
    const rows = dataRows()
    expect(rows.length).toBeGreaterThan(1)
    rows.forEach((r) => expect(r.textContent).toMatch(/blog/i))
    expect(main().queryByText('Hosting Kopi Sekar')).toBeNull()
    await userEvent.clear(main().getByRole('searchbox', { name: 'Cari website' }))
    await userEvent.type(main().getByRole('searchbox', { name: 'Cari website' }), 'zzzz')
    expect(await main().findByText('Tidak ada website yang cocok')).toBeInTheDocument()
  })
  it('tampilan Kolom menampilkan kartu, Daftar kembali ke tabel', async () => {
    app('/hosting')
    await main().findAllByRole('button', { expanded: true })
    await userEvent.click(main().getByRole('button', { name: 'Kolom' }))
    expect(main().getByRole('button', { name: 'Kolom' })).toHaveAttribute('aria-pressed', 'true')
    expect(lists()[0]).toHaveAttribute('data-view', 'kolom')
    expect(dataRows().length).toBeGreaterThan(0)
    await userEvent.click(main().getByRole('button', { name: 'Daftar' }))
    expect(lists()[0]).toHaveAttribute('data-view', 'daftar')
  })
  it('tiap website punya thumbnail di sisi kiri', async () => {
    app('/hosting')
    await main().findAllByRole('button', { expanded: true })
    const rows = dataRows()
    rows.forEach((r) => expect(within(r).getByRole('img', { name: /^Thumbnail / })).toBeInTheDocument())
  })
  it('pagination: 10 per halaman, berikutnya, dan jumlah per halaman bisa diganti', async () => {
    app('/hosting')
    await main().findAllByRole('button', { expanded: true })
    expect(dataRows()).toHaveLength(10)
    expect(main().getByText('1 ke 10 dari 13')).toBeInTheDocument()
    expect(main().getByRole('button', { name: 'Halaman sebelumnya' })).toBeDisabled()
    expect(main().getByText('Halaman 1 dari 2')).toBeInTheDocument()
    await userEvent.click(main().getByRole('button', { name: 'Halaman berikutnya' }))
    expect(main().getByText('11 ke 13 dari 13')).toBeInTheDocument()
    expect(dataRows()).toHaveLength(3)
    expect(main().getByRole('button', { name: 'Halaman berikutnya' })).toBeDisabled()
    await userEvent.click(main().getByRole('button', { name: 'Halaman pertama' }))
    expect(main().getByText('1 ke 10 dari 13')).toBeInTheDocument()
    await userEvent.click(main().getByRole('button', { name: 'Halaman terakhir' }))
    expect(main().getByText('11 ke 13 dari 13')).toBeInTheDocument()
    await userEvent.selectOptions(main().getByLabelText('Ukuran halaman'), '20')
    expect(main().getByText('1 ke 13 dari 13')).toBeInTheDocument()
    expect(dataRows()).toHaveLength(13)
  })
  it('akun baru tetap melihat kartu harga tanpa toolbar', async () => {
    app('/hosting', { scenario: 'baru' })
    expect(await screen.findByRole('heading', { name: 'Pilih Paket Hosting untuk Mulai Membuat Website' })).toBeInTheDocument()
    expect(main().queryByRole('searchbox')).toBeNull()
  })
})

describe('Website dan Aplikasi: jenis', () => {
  it.each([
    ['/website/cms', /WordPress|Moodle|PrestaShop/],
    ['/website/aplikasi', /Docker/],
    ['/website/source-code', /Kode sendiri|Node\.js/],
  ])('%s tampil seperti halaman utama: akordion hosting berisi website jenis itu saja', async (route, tech) => {
    app(route)
    await main().findByRole('searchbox', { name: 'Cari website' })
    const rows = await waitRows()
    expect(rows.length).toBeGreaterThan(0)
    rows.forEach((r) => expect(r.textContent).toMatch(tech))
    const heads = await main().findAllByRole('button', { expanded: true })
    expect(heads.length).toBeGreaterThan(0)
    expect(main().getAllByRole('link', { name: /^Kelola / }).length).toBeGreaterThan(0)
    expect(main().getAllByRole('button', { name: /^Menu / }).length).toBeGreaterThan(0)
    expect(main().getAllByRole('button', { name: /^Buat website di / })[0]).toHaveAttribute('data-variant', 'primary')
    expect(document.querySelectorAll('main [data-variant="primary"]:not([data-repeat])')).toHaveLength(0)
  })
  it('hosting tanpa website sejenis disembunyikan dan jumlah website memakai jenis itu', async () => {
    app('/website/source-code')
    const first = (await main().findAllByRole('button', { expanded: true }))[0]
    expect(main().queryByText('Hosting Blog')).toBeNull()
    expect(first.textContent).toMatch(/\d+ website/)
    expect(first.textContent).not.toMatch(/13 website/)
  })
  it('rute lama dialihkan ke rute baru', async () => {
    app('/website/wordpress')
    expect(await screen.findByRole('heading', { name: 'Website Siap Pakai' })).toBeInTheDocument()
  })
})

async function waitRows() {
  await waitFor(() => expect(lists().length).toBeGreaterThan(0))
  return dataRows()
}

describe('Website dan Aplikasi: menu titik tiga hosting', () => {
  const openMenu = async () => {
    app('/hosting')
    await main().findAllByRole('button', { expanded: true })
    await userEvent.click(main().getByRole('button', { name: 'Menu Hosting Toko Batik' }))
    return within(screen.getByRole('menu', { name: 'Menu Hosting Toko Batik' }))
  }
  it('berisi Ubah Nama Hosting, Perpanjang, dan Upgrade paket di samping Kelola', async () => {
    const menu = await openMenu()
    expect(menu.getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Ubah Nama Hosting', 'Perpanjang', 'Upgrade paket'])
    const kelola = main().getByRole('link', { name: 'Detail Hosting Hosting Toko Batik' })
    expect(kelola.parentElement).toContainElement(main().getByRole('button', { name: 'Menu Hosting Toko Batik' }))
  })
  it('Ubah Nama Hosting mengganti nama di daftar', async () => {
    const menu = await openMenu()
    await userEvent.click(menu.getByRole('menuitem', { name: 'Ubah Nama Hosting' }))
    const dlg = await screen.findByRole('dialog', { name: 'Ubah Nama Hosting' })
    const input = within(dlg).getByLabelText('Nama layanan')
    await userEvent.clear(input)
    await userEvent.type(input, 'Toko Batik Utama')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Simpan' }))
    expect(await main().findByRole('button', { name: /Toko Batik Utama/, expanded: true })).toBeInTheDocument()
    expect(main().queryByText('Hosting Toko Batik')).toBeNull()
  })
  it('Perpanjang membuka halaman perpanjang dengan hosting itu terpilih', async () => {
    const menu = await openMenu()
    await userEvent.click(menu.getByRole('menuitem', { name: 'Perpanjang' }))
    expect(await screen.findByRole('dialog', { name: /Perpanjang tokobatiksekar\.com/ })).toBeInTheDocument()
  })
  it('Upgrade paket menawarkan paket lebih tinggi dan membuat tagihan', async () => {
    const menu = await openMenu()
    await userEvent.click(menu.getByRole('menuitem', { name: 'Upgrade paket' }))
    const dlg = await screen.findByRole('dialog', { name: /Upgrade Hosting Toko Batik/ })
    expect(within(dlg).getAllByRole('radio')).toHaveLength(1)
    await userEvent.click(within(dlg).getByRole('button', { name: 'Lanjut upgrade' }))
    expect(await screen.findByText(/Tagihan upgrade ke paket Legend dibuat/)).toBeInTheDocument()
  })
})

describe('Website dan Aplikasi: putaran lima', () => {
  it('filter status hosting menyaring akordion', async () => {
    app('/hosting')
    await main().findByText('Hosting Toko Batik')
    await userEvent.selectOptions(main().getByRole('combobox', { name: 'Filter status hosting' }), 'Akan terminated')
    expect(main().queryByText('Hosting Toko Batik')).toBeNull()
    await userEvent.selectOptions(main().getByRole('combobox', { name: 'Filter status hosting' }), 'semua')
    expect(await main().findByText('Hosting Toko Batik')).toBeInTheDocument()
  })
  it('tombol hosting bernama Detail hosting dan menuju daftar website hosting itu', async () => {
    app('/hosting')
    expect(await main().findByRole('link', { name: 'Detail Hosting Hosting Toko Batik' })).toHaveAttribute('href', '/hosting/h1/aplikasi')
  })
  it('judul website adalah tautan ke detail, di tampilan daftar maupun kolom', async () => {
    localStorage.setItem('jh-site-view', 'daftar')
    const { unmount } = app('/hosting')
    expect(await main().findByRole('link', { name: 'Toko Batik Sekar, tokobatiksekar.com' })).toHaveAttribute('href', '/hosting/h1/website/ap1')
    unmount()
    localStorage.setItem('jh-site-view', 'kolom')
    app('/hosting')
    expect(await main().findByRole('link', { name: 'Toko Batik Sekar, tokobatiksekar.com' })).toHaveAttribute('href', '/hosting/h1/website/ap1')
    localStorage.removeItem('jh-site-view')
  })
  it('kartu kolom punya menu titik tiga: Ubah nama, Transfer website, Hapus situs; hapus meminta konfirmasi', async () => {
    localStorage.setItem('jh-site-view', 'kolom')
    app('/hosting')
    await userEvent.click(await main().findByRole('button', { name: 'Menu twibbon.tokobatiksekar.com' }))
    const menu = within(screen.getByRole('menu', { name: 'Menu twibbon.tokobatiksekar.com' }))
    expect(menu.getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Ubah nama', 'Ubah domain', 'Transfer website', 'Hapus situs'])
    await userEvent.click(menu.getByRole('menuitem', { name: 'Hapus situs' }))
    const dlg = await screen.findByRole('dialog', { name: /Hapus twibbon\.tokobatiksekar\.com/ })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Hapus situs' }))
    await waitFor(() => expect(main().queryByRole('link', { name: 'twibbon.tokobatiksekar.com' })).toBeNull())
    localStorage.removeItem('jh-site-view')
  })
})

describe('Website dan Aplikasi: ukuran halaman per tampilan', () => {
  it('mode kolom memakai kelipatan 4 (4, 8, 12, 24; awal 8), mode daftar tetap 5, 10, 20, 50', async () => {
    localStorage.setItem('jh-site-view', 'kolom')
    const { unmount } = app('/hosting')
    const size = await main().findByRole('combobox', { name: 'Ukuran halaman' })
    expect([...size.querySelectorAll('option')].map((o) => o.textContent)).toEqual(['4', '8', '12', '24'])
    expect(size).toHaveValue('8')
    unmount()
    localStorage.setItem('jh-site-view', 'daftar')
    app('/hosting')
    const list = await main().findByRole('combobox', { name: 'Ukuran halaman' })
    expect([...list.querySelectorAll('option')].map((o) => o.textContent)).toEqual(['5', '10', '20', '50'])
    localStorage.removeItem('jh-site-view')
  })
})

describe('Website dan Aplikasi: WP Admin', () => {
  it('website WordPress punya tombol WP Admin, website lain tidak', async () => {
    app('/hosting')
    const wp = await main().findByRole('link', { name: 'Buka WP Admin blog.tokobatiksekar.com' })
    expect(wp).toHaveAttribute('href', 'https://blog.tokobatiksekar.com/wp-admin')
    expect(wp).toHaveAttribute('target', '_blank')
    expect(main().queryByRole('link', { name: /Buka WP Admin twibbon/ })).toBeNull()
  })
})

describe('Website dan Aplikasi: hosting akan terminated', () => {
  it('semua Buat website oranye, hosting terminated punya alert perpanjang, tanpa info website berhenti', async () => {
    app('/hosting')
    const creates = await main().findAllByRole('button', { name: /^Buat website di / })
    expect(creates.length).toBe(3)
    creates.forEach((b) => expect(b).toHaveAttribute('data-variant', 'primary'))
    expect(main().getByRole('alert')).toHaveTextContent('Hosting ini berhenti dalam 2 hari')
    expect(main().getByRole('link', { name: 'Perpanjang Hosting Kopi Sekar' })).toHaveAttribute('href', '/akun/tagihan')
    expect(main().queryByText(/website berhenti/)).toBeNull()
  })
})

describe('Website dan Aplikasi: masa aktif', () => {
  it('hover sisa masa aktif menampilkan tanggal, klik membuka Ringkasan hosting', async () => {
    app('/hosting')
    const link = await main().findByRole('link', { name: 'Berakhir dalam 2 hari' })
    expect(link).toHaveAttribute('href', '/hosting/h2')
    await userEvent.hover(link)
    expect(screen.getByRole('tooltip')).toHaveTextContent('5 Des 2026')
  })
})

describe('Daftar website di hosting', () => {
  it('punya kolom nama, domain, jenis, status; cari, filter status, urutkan, WP Admin, dan menu ubah domain', async () => {
    app('/hosting/h1/aplikasi')
    await main().findByText('twibbon.tokobatiksekar.com')
    expect(main().getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['Nama Website', 'Domain', 'Jenis', 'Status', 'Aksi'])
    const row = main().getByRole('row', { name: /twibbon\.tokobatiksekar\.com/ })
    expect(row).toHaveTextContent('Twibbon Kemerdekaan')
    expect(row).toHaveTextContent('Docker')
    expect(within(main().getByRole('row', { name: /^Toko Batik Sekar/ })).getByRole('link', { name: 'Buka WP Admin tokobatiksekar.com' })).toBeInTheDocument()
    expect(within(row).queryByRole('link', { name: /WP Admin/ })).toBeNull()
    expect(within(main().getByRole('combobox', { name: 'Filter status website' })).queryByRole('option', { name: 'Berhenti' })).toBeNull()
    await userEvent.selectOptions(main().getByRole('combobox', { name: 'Filter status website' }), 'deploy')
    expect(main().getAllByRole('row')).toHaveLength(2)
    await userEvent.selectOptions(main().getByRole('combobox', { name: 'Filter status website' }), 'semua')
    await userEvent.type(main().getByRole('searchbox', { name: 'Cari website' }), 'prestashop')
    expect(main().getAllByRole('row')).toHaveLength(2)
    await userEvent.clear(main().getByRole('searchbox', { name: 'Cari website' }))
    await userEvent.click(main().getByRole('button', { name: 'Domain' }))
    expect(main().getByRole('columnheader', { name: 'Domain' })).toHaveAttribute('aria-sort', 'ascending')
    expect(main().getAllByRole('row')[1]).toHaveTextContent('api.tokobatiksekar.com')
    await userEvent.click(main().getByRole('button', { name: 'Menu api.tokobatiksekar.com' }))
    expect(screen.getByRole('menuitem', { name: 'Ubah domain' })).toBeInTheDocument()
  })
})

describe('Beli hosting baru', () => {
  it('membuka tiga paket Icon, Superstar, dan Legend dengan breadcrumb', async () => {
    app('/hosting/beli')
    for (const n of ['Icon', 'Superstar', 'Legend']) expect(await screen.findByRole('heading', { name: n })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Posisi halaman' })).toHaveTextContent('Beli hosting baru')
  })
})
