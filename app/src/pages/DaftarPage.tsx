import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Field, TextInput } from '../components/ui/Field'
import { AuthShell, Memuat, PasswordInput, Pemisah, SsoRow, useJeda } from './authShared'

type Kolom = 'nama' | 'email' | 'pw'

/** Halaman daftar akun baru (simulasi). */
export function DaftarPage() {
  const navigate = useNavigate()
  const { sibuk, jalan } = useJeda()
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState<{ di: Kolom; pesan: string }>()
  useEffect(() => { document.title = 'Daftar · Jagoan Panel' }, [])
  const mulai = () => navigate('/')
  const kirim = (e: FormEvent) => {
    e.preventDefault()
    if (sibuk) return
    if (!nama.trim()) { setErr({ di: 'nama', pesan: 'Isi nama lengkapmu dulu.' }); return }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr({ di: 'email', pesan: 'Isi email yang valid, contoh nama@email.com.' }); return }
    if (pw.length < 8) { setErr({ di: 'pw', pesan: 'Password minimal 8 karakter.' }); return }
    if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw)) { setErr({ di: 'pw', pesan: 'Tambahkan huruf besar dan huruf kecil.' }); return }
    if (!/\d/.test(pw)) { setErr({ di: 'pw', pesan: 'Tambahkan minimal satu angka.' }); return }
    jalan('form', mulai)
  }
  const ubah = (set: (v: string) => void) => (e: { target: { value: string } }) => { set(e.target.value); setErr(undefined) }
  return (
    <AuthShell label="Daftar">
      <header className="flex flex-col gap-1">
        <h1 className="whitespace-nowrap text-page font-bold">Buat akun baru</h1>
      </header>
      <form onSubmit={kirim} noValidate className="flex flex-col gap-4">
        <Field id="daftar-nama" label="Nama lengkap" error={err?.di === 'nama' ? err.pesan : undefined}>
          <TextInput id="daftar-nama" autoComplete="name" placeholder="Nama kamu" invalid={err?.di === 'nama'} value={nama} onChange={ubah(setNama)} />
        </Field>
        <Field id="daftar-email" label="Email" error={err?.di === 'email' ? err.pesan : undefined}>
          <TextInput id="daftar-email" type="email" autoComplete="email" placeholder="nama@email.com" invalid={err?.di === 'email'} value={email} onChange={ubah(setEmail)} />
        </Field>
        <Field id="daftar-pw" label="Password" hint="Minimal 8 karakter, ada huruf besar, huruf kecil, dan angka." error={err?.di === 'pw' ? err.pesan : undefined}>
          <PasswordInput id="daftar-pw" autoComplete="new-password" invalid={err?.di === 'pw'} value={pw} onChange={ubah(setPw)} />
        </Field>
        <Button type="submit" variant="primary" full size="lg" disabled={!!sibuk} aria-busy={sibuk === 'form'}>{sibuk === 'form' ? <Memuat label="Membuat akun…" /> : 'Daftar'}</Button>
      </form>
      <Pemisah teks="atau daftar dengan" />
      <SsoRow sibuk={sibuk} onPilih={(k) => jalan(k, mulai)} />
      <p className="text-center text-ink-muted">Sudah punya akun? <Link to="/masuk" className="font-bold text-brand-700 hover:underline">Masuk di sini</Link></p>
    </AuthShell>
  )
}
