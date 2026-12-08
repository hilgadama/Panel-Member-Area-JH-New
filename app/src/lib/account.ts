import type { Customer } from '../api/types'

export type AccountStep = { id: string; label: string; done: boolean; to: string }

export function accountProgress(setup: Customer['setup']): { done: number; total: 3; steps: AccountStep[] } {
  const steps: AccountStep[] = [
    { id: 'email', label: 'Verifikasi email', done: setup.emailVerified, to: '/akun' },
    { id: 'billing', label: 'Isi data penagihan', done: setup.billing, to: '/akun' },
    { id: '2fa', label: 'Aktifkan verifikasi 2 langkah', done: setup.twoFactor, to: '/akun/keamanan' },
  ]
  return { done: steps.filter((s) => s.done).length, total: 3, steps }
}
