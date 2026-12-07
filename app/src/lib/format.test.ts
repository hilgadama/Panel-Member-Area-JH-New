import { describe, expect, it } from 'vitest'
import { formatRupiah, formatTanggal, greeting } from './format'

describe('formatRupiah', () => {
  it('memakai spasi setelah Rp dan titik ribuan', () => {
    expect(formatRupiah(300000)).toBe('Rp 300.000')
    expect(formatRupiah(465350)).toBe('Rp 465.350')
    expect(formatRupiah(0)).toBe('Rp 0')
  })
})

describe('formatTanggal', () => {
  it('menulis tanggal dengan singkatan bulan Indonesia', () => {
    expect(formatTanggal('2026-12-18')).toBe('18 Des 2026')
    expect(formatTanggal('2027-03-02')).toBe('2 Mar 2027')
    expect(formatTanggal('2026-08-05')).toBe('5 Agu 2026')
  })
})

describe('greeting', () => {
  const at = (h: number) => new Date(2026, 11, 3, h, 0, 0)
  it('berganti menurut jam', () => {
    expect(greeting(at(8))).toBe('Selamat pagi')
    expect(greeting(at(13))).toBe('Selamat siang')
    expect(greeting(at(16))).toBe('Selamat sore')
    expect(greeting(at(20))).toBe('Selamat malam')
  })
})

import { sisaAktif } from './format'
describe('sisaAktif', () => {
  it('menghitung hari kalender', () => {
    expect(sisaAktif('2026-12-18', '2026-12-03')).toBe('Masa aktif tersisa: 15 hari')
    expect(sisaAktif('2026-12-04', '2026-12-03')).toBe('Masa aktif tersisa: 1 hari')
    expect(sisaAktif('2026-12-03', '2026-12-03')).toBe('Masa aktif berakhir hari ini')
    expect(sisaAktif('2026-11-30', '2026-12-03')).toBe('Masa aktif habis 3 hari lalu')
    expect(sisaAktif(null, '2026-12-03')).toBe('-')
  })
})
