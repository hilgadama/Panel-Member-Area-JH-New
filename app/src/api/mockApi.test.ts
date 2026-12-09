import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { homeCondition, sortAttention, sortServices } from './derive'
import { createMockApi } from './mockApi'
import { useAsync } from './useAsync'
import type { AttentionItem } from './types'

const aktif = () => createMockApi('aktif', { delay: 0 })
const baru = () => createMockApi('baru', { delay: 0 })

describe('mockApi skenario aktif', () => {
  it('punya 9 layanan: 3 hosting, 3 domain, 1 email, 2 VPS', async () => {
    const s = await aktif().listServices()
    expect(s).toHaveLength(9)
    expect(s.filter((x) => x.kind === 'vps')).toHaveLength(2)
    expect(s.filter((x) => x.kind === 'web')).toHaveLength(3)
    expect(s.filter((x) => x.kind === 'domain')).toHaveLength(3)
    expect(s.filter((x) => x.kind === 'mail')).toHaveLength(1)
  })
  it('tiga tagihan belum dibayar berjumlah 465350, dua di antaranya lewat jatuh tempo', async () => {
    const inv = await aktif().listInvoices()
    const open = inv.filter((i) => i.status === 'belum-dibayar')
    expect(open.reduce((t, i) => t + i.amount, 0)).toBe(465350)
    expect(open.filter((i) => i.dueDate < '2026-12-03')).toHaveLength(2)
  })
  it('membayar tagihan mengubah status dan memberi tahu pelanggan data', async () => {
    const api = aktif()
    const fn = vi.fn()
    api.subscribe(fn)
    await api.payInvoices(['inv-0010'])
    const inv = await api.listInvoices()
    expect(inv.find((i) => i.id === 'inv-0010')?.status).toBe('lunas')
    expect(fn).toHaveBeenCalled()
  })
  it('membuat tiket menambah daftar tiket paling atas', async () => {
    const api = aktif()
    const t = await api.createTicket({ subject: 'Website lambat', category: 'Hosting', message: 'Sejak kemarin.' })
    const list = await api.listTickets()
    expect(list[0].id).toBe(t.id)
    expect(list[0].subject).toBe('Website lambat')
  })
})

describe('mockApi skenario baru', () => {
  it('tanpa layanan dan tanpa tagihan', async () => {
    const api = baru()
    expect(await api.listServices()).toEqual([])
    expect(await api.listInvoices()).toEqual([])
    expect(await api.listAttention()).toEqual([])
  })
})

describe('derive', () => {
  it('homeCondition: baru bila tanpa layanan aktif dan tanpa tagihan terbuka', async () => {
    const b = baru(), a = aktif()
    expect(homeCondition(await b.listServices(), await b.listInvoices())).toBe('baru')
    expect(homeCondition(await a.listServices(), await a.listInvoices())).toBe('aktif')
  })
  it('sortAttention: ditahan, login, ssl, kuota, dokumen, jatuh-tempo', () => {
    const mk = (kind: AttentionItem['kind']): AttentionItem => ({ id: kind, kind, title: kind, detail: '', actionLabel: '', href: '/' })
    expect(sortAttention([mk('dokumen'), mk('jatuh-tempo'), mk('ssl'), mk('ditahan'), mk('kuota'), mk('login')]).map((x) => x.kind)).toEqual(['jatuh-tempo', 'ditahan', 'login', 'ssl', 'kuota', 'dokumen'])
  })
  it('sortServices menaruh yang butuh aksi dulu, lalu jatuh tempo terdekat', async () => {
    const s = sortServices(await aktif().listServices())
    expect(s.slice(0, 2).every((x) => x.status !== 'aktif')).toBe(true)
    const aktifRows = s.filter((x) => x.status === 'aktif')
    const dates = aktifRows.map((x) => x.until!)
    expect(dates).toEqual([...dates].sort())
  })
})

describe('useAsync', () => {
  it('loading dulu, lalu data', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.resolve(42), []))
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBe(42)
  })
})
