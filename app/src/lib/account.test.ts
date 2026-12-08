import { describe, expect, it } from 'vitest'
import { accountProgress } from './account'

describe('accountProgress', () => {
  it('menghitung langkah yang selesai dan menunjuk tujuannya', () => {
    const p = accountProgress({ emailVerified: true, billing: false, twoFactor: false })
    expect(p).toMatchObject({ done: 1, total: 3 })
    expect(p.steps.map((s) => [s.label, s.done, s.to])).toEqual([
      ['Verifikasi email', true, '/akun'],
      ['Isi data penagihan', false, '/akun'],
      ['Aktifkan verifikasi 2 langkah', false, '/akun/keamanan'],
    ])
  })
  it('semua selesai', () => {
    expect(accountProgress({ emailVerified: true, billing: true, twoFactor: true }).done).toBe(3)
  })
})
