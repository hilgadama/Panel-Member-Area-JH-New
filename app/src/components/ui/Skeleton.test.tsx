import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { PageSkeleton } from './Skeleton'

describe('PageSkeleton', () => {
  it.each([['/akun', 'form'], ['/akun/bagikan', 'tabel'], ['/akun/keamanan', 'sakelar'], ['/akun/keamanan/sesi', 'baris'], ['/akun/tagihan/INV-1', 'detail'], ['/addon', 'kartu'], ['/domain/d1', 'detail'], ['/domain/d1/dns', 'tabel']])('%s memakai rangka %s', (path, bentuk) => {
    render(<MemoryRouter initialEntries={[path]}><PageSkeleton /></MemoryRouter>)
    expect(screen.getByRole('status', { name: 'Memuat halaman' })).toHaveAttribute('data-bentuk', bentuk)
  })
})
