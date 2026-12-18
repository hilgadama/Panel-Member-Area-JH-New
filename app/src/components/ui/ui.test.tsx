import { MemoryRouter } from 'react-router-dom'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Badge } from './Badge'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { Field, TextInput } from './Field'
import { Skeleton, PageSkeleton } from './Skeleton'
import { Switch } from './Switch'
import { UnderlineTabs } from './Tabs'
import { ToastProvider, useToast } from './Toast'

describe('Field', () => {
  it('menghubungkan label, menandai invalid, dan menampilkan pesan error sebagai alert', () => {
    render(<Field id="e" label="Email" error="Isi email kamu dulu."><TextInput id="e" invalid /></Field>)
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Isi email kamu dulu.')
  })
  it('menambahkan tanda opsional pada label', () => {
    render(<Field id="n" label="Nama belakang" optional><TextInput id="n" /></Field>)
    expect(screen.getByText('(opsional)')).toBeInTheDocument()
  })
})

describe('Switch', () => {
  it('membalik aria-checked saat diklik', async () => {
    function S() { const [v, setV] = useState(false); return <Switch checked={v} onChange={setV} label="Perpanjang otomatis" /> }
    render(<S />)
    const sw = screen.getByRole('switch', { name: 'Perpanjang otomatis' })
    expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(sw)
    expect(sw).toHaveAttribute('aria-checked', 'true')
  })
})

describe('UnderlineTabs', () => {
  it('memilih tab dan menandai aria-selected', async () => {
    const onChange = vi.fn()
    render(<UnderlineTabs value="a" onChange={onChange} tabs={[{ id: 'a', label: 'Dibeli' }, { id: 'b', label: 'Domain luar' }]} />)
    expect(screen.getByRole('tab', { name: 'Dibeli' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(screen.getByRole('tab', { name: 'Domain luar' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })
})

describe('Button dan Badge', () => {
  it('tombol disabled tidak memanggil handler', async () => {
    const fn = vi.fn()
    render(<Button disabled onClick={fn}>Bayar</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Bayar' }))
    expect(fn).not.toHaveBeenCalled()
  })
  it('badge menampilkan teks status', () => {
    render(<Badge tone="ok" dot>Aktif</Badge>)
    expect(screen.getByText('Aktif')).toBeInTheDocument()
  })
})

describe('Dialog', () => {
  it('terbuka sebagai dialog modal, memfokuskan isi, dan tertutup dengan Esc', async () => {
    const onClose = vi.fn()
    render(<Dialog open title="Buat database" onClose={onClose}><TextInput id="nm" aria-label="Nama" /></Dialog>)
    const d = screen.getByRole('dialog', { name: 'Buat database' })
    expect(d).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByLabelText('Nama')).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })
  it('tidak merender apa pun saat tertutup', () => {
    render(<Dialog open={false} title="X" onClose={() => {}}>isi</Dialog>)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('Toast', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })
  it('menampilkan pesan lalu menghilang sendiri', () => {
    function T() { const t = useToast(); return <button onClick={() => t.show('Database berhasil dibuat')}>x</button> }
    render(<ToastProvider><T /></ToastProvider>)
    act(() => { screen.getByText('x').click() })
    expect(screen.getByRole('status')).toHaveTextContent('Database berhasil dibuat')
    act(() => { vi.advanceTimersByTime(4000) })
    expect(screen.queryByText('Database berhasil dibuat')).toBeNull()
  })
})

describe('Skeleton', () => {
  it('Skeleton disembunyikan dari pembaca layar dan PageSkeleton memberi tahu sedang memuat', () => {
    const { container } = render(<><Skeleton className="h-4" /><MemoryRouter><PageSkeleton /></MemoryRouter></>)
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
    expect(screen.getByRole('status', { name: 'Memuat halaman' })).toHaveAttribute('aria-busy', 'true')
  })
})
