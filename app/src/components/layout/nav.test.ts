import { describe, expect, it } from 'vitest'
import { activeGroupId, allNavTargets, isChildActive, isNodeActive, navGroups } from './nav'

const node = (id: string) => navGroups.flatMap((g) => g.items).find((n) => n.id === id)!
const child = (id: string) => children.find((c) => c.id === id)!
const children = navGroups.flatMap((g) => g.items).flatMap((n) => n.children ?? [])

describe('pohon menu', () => {
  it('urutannya sesuai susunan menu pemilik', () => {
    expect(navGroups).toHaveLength(1)
    expect(navGroups[0].items.map((n) => n.label)).toEqual(['Beranda', 'Website dan Aplikasi', 'Hosting', 'Domain', 'AI Builder', 'VPS', 'Email', 'Addon', 'Integrasi'])
  })
  it('anak tiap grup sesuai daftar', () => {
    const labels = (id: string) => navGroups.flatMap((g) => g.items).find((n) => n.id === id)?.children?.map((c) => c.label)
    expect(labels('hosting')).toEqual(['Website Siap Pakai', 'Aplikasi & Tools', 'Website Custom', 'Migrasi'])
    expect(labels('domain')).toEqual(['Cari domain', 'Transfer'])
    expect(labels('vps')).toBeUndefined()
    expect(labels('email')).toBeUndefined()
  })
  it('tidak ada grup Lainnya maupun menu Support', () => {
    expect(navGroups.some((g) => g.label === 'Lainnya')).toBe(false)
    expect(node('support')).toBeUndefined()
  })
  it('id dan rute unik', () => {
    const ids = [...navGroups.flatMap((g) => g.items).map((n) => n.id), ...children.map((c) => c.id)]
    expect(new Set(ids).size).toBe(ids.length)
    const tos = allNavTargets.map((t) => t.to)
    expect(new Set(tos).size).toBe(tos.length)
  })
})

describe('grup aktif', () => {
  it.each([
    ['/domain/transfer', 'domain'], ['/domain', 'domain'], ['/hosting/migrasi', 'hosting'],
    ['/domain/d1/dns', 'domain'], ['/website/cms', 'hosting'],
  ])('%s membuka grup %s', (path, id) => expect(activeGroupId(path)).toBe(id))
  it.each(['/', '/hosting/h1/database', '/akun/tagihan', '/addon', '/integrasi', '/tiket', '/vps', '/email/beli'])('%s tidak membuka grup mana pun', (path) => expect(activeGroupId(path)).toBeUndefined())
})


describe('menu utama aktif', () => {
  it('Website aktif untuk daftar, tetapi tidak untuk Migrasi dan halaman kelola hosting', () => {
    expect(isNodeActive(node('hosting'), '/hosting')).toBe(true)
    expect(isNodeActive(node('hosting'), '/hosting/h1/aplikasi')).toBe(false)
    expect(isNodeActive(node('hosting-aktif'), '/hosting/h1/aplikasi')).toBe(true)
    expect(isNodeActive(node('hosting-aktif'), '/hosting/daftar')).toBe(true)
    expect(isNodeActive(node('hosting-aktif'), '/hosting/migrasi')).toBe(false)
    expect(isNodeActive(node('hosting'), '/hosting/migrasi')).toBe(false)
    expect(isChildActive(child('hosting-migrasi'), '/hosting/migrasi')).toBe(true)
  })
  it('Domain aktif untuk daftar dan detail, tetapi tidak di rute saudaranya', () => {
    expect(isNodeActive(node('domain'), '/domain')).toBe(true)
    expect(isNodeActive(node('domain'), '/domain/d1/dns')).toBe(true)
    expect(isNodeActive(node('domain'), '/domain/early-renewal')).toBe(true)
    expect(isNodeActive(node('domain'), '/domain/transfer')).toBe(false)
    expect(isChildActive(child('domain-transfer'), '/domain/transfer')).toBe(true)
  })
  it('VPS dan Email aktif untuk semua rute di bawahnya', () => {
    expect(isNodeActive(node('vps'), '/vps/produk')).toBe(true)
    expect(isNodeActive(node('vps'), '/vps/v1/firewall')).toBe(true)
    expect(isNodeActive(node('email'), '/email/beli')).toBe(true)
  })
})

describe('target pencarian', () => {
  it('hanya memuat yang punya rute, dengan petunjuk induknya', () => {
    expect(allNavTargets.find((t) => t.to === '/domain/transfer')).toMatchObject({ label: 'Transfer', hint: 'Domain' })
    expect(allNavTargets.find((t) => t.to === '/addon')).toMatchObject({ label: 'Addon', hint: 'Menu' })
    expect(allNavTargets.some((t) => t.label === 'Live support')).toBe(false)
  })
})
