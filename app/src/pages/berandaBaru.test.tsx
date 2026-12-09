import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dayOfYear, sapaanAktif, sapaanBaru } from '../lib/sapaan'
import { remaining } from '../lib/promo'
import { AppRoutes } from '../routes'
import { renderApp } from '../test/render'

const aktif = () => renderApp(<AppRoutes />, { route: '/', scenario: 'aktif' })
const baru = (opts: Parameters<typeof renderApp>[1] = {}) => renderApp(<AppRoutes />, { route: '/', scenario: 'baru', ...opts })

describe('remaining', () => {
  it('menghitung hari dan jam sampai akhir hari berakhir', () => {
    const r = remaining('2026-12-31', Date.parse('2026-12-03T00:00:00'))
    expect(r).toMatchObject({ over: false, days: 28, clock: '23:59:59' })
    expect(remaining('2026-12-31', Date.parse('2027-01-01T00:00:00')).over).toBe(true)
  })
})

describe('Beranda pelanggan aktif: promo bergantian', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-12-03T00:00:00')) })
  afterEach(() => vi.useRealTimers())

  it('menampilkan promo pertama dengan hitung mundur dan satu tombol utama', async () => {
    aktif()
    const promo = await screen.findByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })
    expect(promo).toHaveTextContent('Promo Desember 2026')
    expect(promo).not.toHaveTextContent('AKHIRTAHUN')
    expect(promo).toHaveTextContent('Diskon hingga 60%')
    expect(promo).toHaveTextContent('28 hari 23:59:59')
    // Ada tagihan lewat jatuh tempo dengan tombol Bayar sekarang (merah, di dalam accordion), jadi tombol promo turun jadi secondary.
    expect(within(promo).getByRole('link', { name: /Lihat paket promo/ })).toHaveAttribute('data-variant', 'secondary')
    await userEvent.click(screen.getByRole('button', { name: /^2 tagihan sudah lewat jatuh tempo/ }))
    expect(screen.getByRole('link', { name: 'Bayar sekarang' })).toHaveAttribute('data-variant', 'danger')
    expect(document.querySelectorAll('main [data-variant="primary"]').length).toBeLessThanOrEqual(1)
  })
  it('tombol berikutnya, sebelumnya, dan titik berganti antar tiga promo', async () => {
    aktif()
    await screen.findByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })
    expect(screen.getAllByRole('button', { name: /^Promo \d: / })).toHaveLength(3)
    await userEvent.click(screen.getByRole('button', { name: 'Promo berikutnya' }))
    const dom = screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' })
    expect(within(dom).getByRole('link', { name: 'Cari domain' })).toHaveAttribute('href', '/domain/daftar')
    await userEvent.click(screen.getByRole('button', { name: /^Promo 3: / }))
    expect(screen.getByRole('region', { name: 'Cloud VPS KVM, diskon bulan pertama' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Promo berikutnya' }))
    expect(screen.getByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Promo sebelumnya' }))
    expect(screen.getByRole('region', { name: 'Cloud VPS KVM, diskon bulan pertama' })).toBeInTheDocument()
  })
  it('promo bergantian sendiri dan berhenti saat kursor di atasnya', async () => {
    vi.useRealTimers()
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    aktif()
    await screen.findByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })
    // tunggu semua muatan data selesai agar carousel tidak dipasang ulang setelah waktu dimajukan
    await act(async () => { await new Promise((r) => setTimeout(r, 50)) })
    await screen.findByRole('region', { name: 'Akhir tahun, saatnya onlinekan bisnismu' })
    await act(async () => { vi.advanceTimersByTime(7100) })
    expect(screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' })).toBeInTheDocument()
    await userEvent.hover(screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' }))
    await act(async () => { vi.advanceTimersByTime(20000) })
    expect(screen.getByRole('region', { name: 'Domain .id cuma Rp 15.000' })).toBeInTheDocument()
  })
})

describe('Beranda baru: asisten paket', () => {
  const H = 'Masih bingung mau pilih paket apa?'
  const ready = async () => { baru(); await screen.findByRole('heading', { name: H }) }
  /** Di Beranda, memilih kebutuhan lalu Lanjut membuka halaman Pemandu paket. */
  const mulai = async (name: RegExp) => {
    await userEvent.click(await screen.findByRole('radio', { name }))
    await userEvent.click(screen.getByRole('button', { name: /^Lanjut$/ }))
  }
  const pick = async (name: RegExp) => userEvent.click(await screen.findByRole('radio', { name }))
  const lanjut = async () => userEvent.click(screen.getByRole('button', { name: /^Lanjut$/ }))
  const checkout = async () => userEvent.click(await screen.findByRole('button', { name: /Lanjut ke checkout/ }))
  const pay = async () => {
    await checkout()
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/akun/tagihan'))
    const dlg = await screen.findByRole('dialog', { name: 'Bayar tagihan' })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Bayar sekarang' }))
  }
  it('Beranda menampilkan empat kebutuhan; tombol Lanjut baru muncul setelah memilih', async () => {
    await ready()
    const card = screen.getByRole('region', { name: H })
    const g = within(card).getByRole('radiogroup', { name: 'Kamu mau bikin apa?' })
    expect(within(g).getAllByRole('radio').map((r) => r.textContent)).toEqual(['Website', 'Email bisnis', 'Server game', 'Server untuk aplikasi'])
    expect(within(card).queryByRole('button', { name: /^Lanjut$/ })).toBeNull()
    expect(document.querySelectorAll('main [data-variant="primary"]')).toHaveLength(0)
    await userEvent.click(within(g).getByRole('radio', { name: /Server game/ }))
    expect(within(card).getByRole('button', { name: /^Lanjut$/ })).toBeInTheDocument()
    expect(screen.getByTestId('where')).not.toHaveTextContent('/pilih-paket')
  })
  it('Lanjut membuka halaman Pemandu paket dengan pertanyaan pertama, tanpa penunjuk langkah', async () => {
    await ready()
    await mulai(/^Website$/)
    expect(screen.getByTestId('where')).toHaveTextContent('/pilih-paket/website')
    const g = await screen.findByRole('radiogroup', { name: 'Website apa yang mau kamu buat?' })
    expect(within(g).getAllByRole('radio').map((r) => r.querySelector('.font-semibold')?.textContent)).toEqual(['Toko online', 'Perusahaan atau usaha', 'Sekolah atau lembaga', 'Portofolio atau blog', 'Lainnya'])
    expect(screen.queryByRole('list', { name: 'Langkah' })).toBeNull()
    expect(screen.getByRole('button', { name: /^Lanjut$/ })).toBeDisabled()
  })
  it('toko online: tanya pengunjung, lalu langsung ringkasan dengan WooCommerce dipilihkan', async () => {
    await ready()
    await mulai(/^Website$/)
    await pick(/Toko online/)
    await lanjut()
    await screen.findByRole('radiogroup', { name: 'Kira-kira berapa pengunjung tokomu per bulan?' })
    await pick(/Mulai ramai/)
    await lanjut()
    expect(await screen.findByRole('heading', { name: 'Periksa pilihanmu' })).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup', { name: /dibuat pakai apa/ })).toBeNull()
    expect(screen.getByText('Mulai ramai')).toBeInTheDocument()
    expect(screen.getByText('WooCommerce')).toBeInTheDocument()
    expect(screen.getByText('tokoku.jagoanweb.id')).toBeInTheDocument()
    expect(screen.getByText('Hosting Superstar')).toBeInTheDocument()
  })
  it('sekolah: tanpa pertanyaan pengunjung, langsung ringkasan dengan WordPress, bayar, website ada di hosting baru', async () => {
    await ready()
    await mulai(/^Website$/)
    await pick(/Sekolah atau lembaga/)
    await lanjut()
    await screen.findByRole('heading', { name: 'Periksa pilihanmu' })
    expect(screen.getByText('WordPress')).toBeInTheDocument()
    expect(screen.getByText('sekolahku.jagoanweb.id')).toBeInTheDocument()
    await pay()
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent(/\/hosting\/.+\/aplikasi/))
    expect(await screen.findByText('Website Sekolah')).toBeInTheDocument()
  }, 15000)
  it('Ubah di ringkasan membawa kembali ke langkah itu', async () => {
    await ready()
    await mulai(/^Website$/)
    await pick(/Portofolio atau blog/)
    await lanjut()
    await screen.findByRole('heading', { name: 'Periksa pilihanmu' })
    await userEvent.click(screen.getByRole('button', { name: 'Ubah Jenis website' }))
    expect(await screen.findByRole('radiogroup', { name: 'Website apa yang mau kamu buat?' })).toBeInTheDocument()
  })
  it('server game: bayar tagihan lalu server muncul di menu VPS', async () => {
    await ready()
    await mulai(/Server game/)
    await screen.findByRole('radiogroup', { name: 'Game apa yang mau dimainkan?' })
    await pick(/^Minecraft/)
    await lanjut()
    await pick(/Sampai 40 pemain/)
    await lanjut()
    expect(await screen.findByText('Game M untuk Minecraft')).toBeInTheDocument()
    await pay()
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/vps'))
    expect(await screen.findByText('minecraft-server')).toBeInTheDocument()
    expect(screen.getByText(/Server Game · Game M/)).toBeInTheDocument()
  }, 15000)
  it('VPS Windows: bayar tagihan lalu server muncul di menu VPS', async () => {
    await ready()
    await mulai(/Server untuk aplikasi/)
    await pick(/Tim IT kami sendiri/)
    await lanjut()
    await pick(/^Windows/)
    await lanjut()
    expect(await screen.findByText('VPS Windows 1')).toBeInTheDocument()
    await pay()
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/vps'))
    expect(await screen.findByText('server-kantor')).toBeInTheDocument()
  }, 15000)
  it('email bisnis: minta nama domain di ringkasan, lalu email muncul di menu Email', async () => {
    await ready()
    await mulai(/Email bisnis/)
    await pick(/6 sampai 25 orang/)
    await lanjut()
    await pick(/Belum punya/)
    await lanjut()
    expect(await screen.findByText('Email Bisnis')).toBeInTheDocument()
    await checkout()
    expect(screen.getByText('Tulis nama domain seperti usahamu.com')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Nama domain yang mau didaftarkan'), 'kopisenja.id')
    expect(screen.getByText(/Rp 235\.000\/tahun/)).toBeInTheDocument()
    await pay()
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/email'))
    expect(await screen.findAllByText('kopisenja.id')).not.toHaveLength(0)
  }, 15000)
  it('Kembali dari pertanyaan pertama mengembalikan ke pilihan kebutuhan di Beranda', async () => {
    await ready()
    await mulai(/Email bisnis/)
    await screen.findByRole('radiogroup', { name: 'Berapa orang yang butuh alamat email?' })
    await userEvent.click(screen.getByRole('button', { name: 'Kembali' }))
    expect(await screen.findByRole('radiogroup', { name: 'Kamu mau bikin apa?' })).toBeInTheDocument()
    await mulai(/Server untuk aplikasi/)
    expect(await screen.findByRole('radiogroup', { name: 'Siapa yang akan mengurus servernya?' })).toBeInTheDocument()
  })
})

describe('Sapaan harian', () => {
  const d = (s: string) => new Date(`${s}T09:00:00`)
  it('berganti tiap hari dan tetap sama sepanjang hari yang sama', () => {
    expect(sapaanBaru(d('2026-12-03'), 'Dorothy')).toEqual(sapaanBaru(new Date('2026-12-03T21:00:00'), 'Dorothy'))
    const week = Array.from({ length: 7 }, (_, k) => sapaanBaru(d(`2026-12-${String(3 + k).padStart(2, '0')}`), 'Dorothy').judul)
    expect(new Set(week).size).toBe(7)
    expect(dayOfYear(d('2026-12-04'))).toBe(dayOfYear(d('2026-12-03')) + 1)
  })
  it('memakai nama pelanggan dan tanpa ajakan membeli', () => {
    for (let k = 1; k <= 7; k++) {
      const s = sapaanBaru(d(`2026-12-0${k}`), 'Dorothy')
      expect(s.judul).toContain('Dorothy')
      expect(s.sub).not.toMatch(/diskon|promo|beli sekarang/i)
    }
    expect(sapaanAktif(d('2026-12-03'), 'Dorothy', 2).sub).toMatch(/2 hal/)
    expect(sapaanAktif(d('2026-12-03'), 'Dorothy', 0).sub).toMatch(/aman/)
  })
})
