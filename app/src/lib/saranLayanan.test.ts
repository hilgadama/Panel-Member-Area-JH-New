import { describe, expect, it } from 'vitest'
import type { Service } from '../api/types'
import { saranIntro, saranLayanan } from './saranLayanan'

const svc = (kind: Service['kind'], i = 0): Service => ({ id: `${kind}${i}`, kind, name: `${kind}${i}`, meta: '', status: 'aktif', statusLabel: 'Aktif', until: '2027-01-01', action: 'Kelola', href: '/' })
const ids = (s: Service[], n?: number) => saranLayanan(s, n).map((x) => x.id)

describe('saranLayanan', () => {
  it('domain tanpa hosting: hosting didahulukan, lalu email, tutorial domain, dan AI Builder', () => {
    expect(ids([svc('domain')]).slice(0, 3)).toEqual(['hosting', 'email', 'ai'])
  })
  it('hanya punya hosting: email dan AI Builder di depan, hosting tidak ditawarkan ulang', () => {
    const r = ids([svc('web'), svc('web', 1)], 9)
    expect(r.slice(0, 2)).toEqual(['email', 'ai'])
    expect(r.indexOf('hosting')).toBeGreaterThan(r.indexOf('migrasi'))
  })
  it('layanan yang sudah dimiliki muncul sebagai "tambah" di belakang', () => {
    const r = saranLayanan([svc('web'), svc('domain'), svc('mail'), svc('vps')], 9)
    expect(r[0].id).toBe('ai')
    expect(r.find((s) => s.id === 'email')?.title).toMatch(/^Tambah/)
    expect(r.slice(-4).map((s) => s.id)).toEqual(expect.arrayContaining(['hosting', 'domain', 'email', 'vps']))
  })
  it('tutorial ikut disarankan, dibuka di luar panel, dan semua punya gambar', () => {
    const r = saranLayanan([svc('web')])
    const t = r.filter((s) => s.id.startsWith('tutor-'))
    expect(t.length).toBe(3)
    expect(t.every((s) => s.external && s.label === 'Tutorial')).toBe(true)
    expect(r.every((s) => s.image.startsWith('/screenshots/rec-'))).toBe(true)
  })
  it('salinan menyesuaikan layanan yang dimiliki', () => {
    const r = saranLayanan([svc('web')])
    expect(r.find((x) => x.id === 'email')?.title).toBe('Websitemu sudah online, lengkapi dengan email')
    expect(r.find((x) => x.id === 'ai')?.body).toMatch(/sudah punya hosting/)
    expect(saranLayanan([svc('domain')]).find((x) => x.id === 'hosting')?.title).toBe('Domainmu belum ada websitenya')
  })
  it('kalimat pembuka mengikuti layanan terbanyak', () => {
    expect(saranIntro([svc('web'), svc('web', 1), svc('domain')])).toMatch(/hosting/)
    expect(saranIntro([svc('domain')])).toMatch(/domain/)
    expect(saranIntro([])).toMatch(/Mulai/)
  })
})
