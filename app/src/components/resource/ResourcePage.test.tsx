import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test/render'
import { Button } from '../ui/Button'
import { ResourcePage } from './ResourcePage'

type Row = { id: string; name: string; size: number }
const seed: Row[] = [{ id: '1', name: 'tokobatik_wp', size: 120 }, { id: '2', name: 'tokobatik_api', size: 45 }]

function Demo({ rows = seed, delay = 0 }: { rows?: Row[]; delay?: number }) {
  return (
    <ResourcePage<Row>
      title="Database"
      description="Kelola database di hosting ini."
      load={() => new Promise((r) => setTimeout(() => r(rows), delay))}
      columns={[
        { header: 'Nama', primary: true, cell: (r) => r.name },
        { header: 'Ukuran', cell: (r) => `${r.size} MB` },
      ]}
      empty={{ kind: 'kosong', title: 'Belum ada database', text: 'Buat database pertamamu.' }}
      create={{
        label: 'Buat database', title: 'Buat database baru', submit: 'Buat database',
        fields: [{ name: 'name', label: 'Nama database', required: true, placeholder: 'contoh: toko_utama' }],
        make: (v) => ({ id: `n${v.name}`, name: v.name, size: 0 }),
        toast: (r) => `Database ${r.name} berhasil dibuat`,
      }}
      actions={(r, ctx) => (
        <Button size="sm" variant="ghost" onClick={() => ctx.confirmRemove(r, { title: `Hapus ${r.name}?`, text: 'Data di dalamnya ikut terhapus.', confirm: 'Hapus database', toast: `${r.name} dihapus` })}>Hapus</Button>
      )}
    />
  )
}

describe('ResourcePage', () => {
  it('menampilkan skeleton saat memuat lalu daftar', async () => {
    renderApp(<Demo delay={40} />)
    expect(screen.getByRole('status', { name: 'Memuat halaman' })).toBeInTheDocument()
    expect(await screen.findByText('tokobatik_wp')).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'Memuat halaman' })).toBeNull()
  })

  it('menampilkan keadaan kosong dengan ajakan membuat', async () => {
    renderApp(<Demo rows={[]} />)
    expect(await screen.findByText('Belum ada database')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Buat database' })[0])
    expect(screen.getByRole('dialog', { name: 'Buat database baru' })).toBeInTheDocument()
  })

  it('membuat baris baru lewat dialog dan memberi tahu lewat toast', async () => {
    renderApp(<Demo />)
    await screen.findByText('tokobatik_wp')
    await userEvent.click(screen.getByRole('button', { name: 'Buat database' }))
    const dlg = screen.getByRole('dialog', { name: 'Buat database baru' })
    await userEvent.type(within(dlg).getByLabelText('Nama database'), 'toko_baru')
    await userEvent.click(within(dlg).getByRole('button', { name: 'Buat database' }))
    expect(await screen.findByText('toko_baru')).toBeInTheDocument()
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Database toko_baru berhasil dibuat')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('menolak isian wajib yang kosong dengan pesan di bawah kolom', async () => {
    renderApp(<Demo />)
    await screen.findByText('tokobatik_wp')
    await userEvent.click(screen.getByRole('button', { name: 'Buat database' }))
    const dlg = screen.getByRole('dialog', { name: 'Buat database baru' })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Buat database' }))
    expect(within(dlg).getByRole('alert')).toHaveTextContent('Isi nama database dulu.')
    expect(within(dlg).getByLabelText('Nama database')).toHaveAttribute('aria-invalid', 'true')
  })

  it('meminta konfirmasi sebelum menghapus, dan Batal tidak menghapus', async () => {
    renderApp(<Demo />)
    await screen.findByText('tokobatik_wp')
    await userEvent.click(screen.getAllByRole('button', { name: 'Hapus' })[0])
    let dlg = screen.getByRole('dialog', { name: 'Hapus tokobatik_wp?' })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Batal' }))
    expect(screen.getByText('tokobatik_wp')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Hapus' })[0])
    dlg = screen.getByRole('dialog', { name: 'Hapus tokobatik_wp?' })
    await userEvent.click(within(dlg).getByRole('button', { name: 'Hapus database' }))
    expect(screen.queryByText('tokobatik_wp')).toBeNull()
  })
})
