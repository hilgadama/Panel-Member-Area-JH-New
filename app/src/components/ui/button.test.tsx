import { render, screen } from '@testing-library/react'
import { X } from 'lucide-react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Button, LinkButton } from './Button'
import { IconButton } from './IconButton'

describe('hierarki tombol', () => {
  it('Button tanpa variant bernilai secondary, dan variant lain tercatat di data-variant', () => {
    render(<><Button>Satu</Button><Button variant="primary">Dua</Button><Button variant="ghost">Tiga</Button><Button variant="danger">Empat</Button></>)
    expect(screen.getByRole('button', { name: 'Satu' })).toHaveAttribute('data-variant', 'secondary')
    expect(screen.getByRole('button', { name: 'Dua' })).toHaveAttribute('data-variant', 'primary')
    expect(screen.getByRole('button', { name: 'Tiga' })).toHaveAttribute('data-variant', 'ghost')
    expect(screen.getByRole('button', { name: 'Empat' })).toHaveAttribute('data-variant', 'danger')
  })
  it('LinkButton juga mencatat data-variant', () => {
    render(<MemoryRouter><LinkButton to="/x" variant="primary">Pergi</LinkButton></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Pergi' })).toHaveAttribute('data-variant', 'primary')
  })
  it('onDark ditandai untuk tombol di atas kartu gelap', () => {
    render(<Button onDark>Coba</Button>)
    expect(screen.getByRole('button', { name: 'Coba' })).toHaveAttribute('data-on-dark', 'true')
  })
  it('IconButton punya nama aksesibel, tooltip, dan data-variant="icon"', () => {
    render(<IconButton label="Tutup" icon={X} />)
    const b = screen.getByRole('button', { name: 'Tutup' })
    expect(b).toHaveAttribute('title', 'Tutup')
    expect(b).toHaveAttribute('data-variant', 'icon')
  })
  it('IconButton tanpa label ditolak oleh tipe', () => {
    // @ts-expect-error label wajib
    const el = <IconButton icon={X} />
    expect(el).toBeTruthy()
  })
})
