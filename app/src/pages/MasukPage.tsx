import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Field, TextInput } from '../components/ui/Field'
import { AuthShell, Memuat, PasswordInput, Pemisah, SsoRow, useJeda } from './authShared'

// Simulasi: belum tersambung ke server.
const PASSWORD_CONTOH = 'rahasia123'

/** Halaman masuk: email dan password, atau Google, GitHub, passkey. */
export function MasukPage() {
  const navigate = useNavigate()
  const { sibuk, jalan } = useJeda()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState<{ di: 'email' | 'pw'; pesan: string }>()
  useEffect(() => { document.title = 'Masuk · Jagoan Panel' }, [])
  const masuk = () => navigate('/')
  const kirim = (e: FormEvent) => {
    e.preventDefault()
    if (sibuk) return
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr({ di: 'email', pesan: 'Isi email yang valid, contoh nama@email.com.' }); return }
    jalan('form', () => {
      if (pw !== PASSWORD_CONTOH) { setErr({ di: 'pw', pesan: 'Email atau password belum cocok. Ketik ulang dengan teliti.' }); return }
      masuk()
    })
  }
  return (
    <AuthShell label="Masuk">
      <header className="flex flex-col gap-1">
        <h1 className="whitespace-nowrap text-page font-bold">Masuk ke Panel Jagoan Hosting</h1>
      </header>
      <form onSubmit={kirim} noValidate className="flex flex-col gap-4">
        <Field id="masuk-email" label="Email" error={err?.di === 'email' ? err.pesan : undefined}>
          <TextInput id="masuk-email" type="email" autoComplete="email" placeholder="nama@email.com" invalid={err?.di === 'email'} value={email} onChange={(e) => { setEmail(e.target.value); setErr(undefined) }} />
        </Field>
        <Field id="masuk-pw" label="Password" error={err?.di === 'pw' ? err.pesan : undefined}>
          <PasswordInput id="masuk-pw" autoComplete="current-password" invalid={err?.di === 'pw'} value={pw} onChange={(e) => { setPw(e.target.value); setErr(undefined) }} />
        </Field>
        <Link to="/masuk" className="self-end text-caption-strong font-bold text-brand-700 hover:underline">Lupa password?</Link>
        <Button type="submit" variant="primary" full size="lg" disabled={!!sibuk} aria-busy={sibuk === 'form'}>{sibuk === 'form' ? <Memuat label="Memeriksa…" /> : 'Masuk'}</Button>
      </form>
      <Pemisah teks="atau masuk dengan" />
      <SsoRow sibuk={sibuk} onPilih={(k) => jalan(k, masuk)} />
      <p className="text-center text-ink-muted">Belum punya akun? <Link to="/daftar" className="font-bold text-brand-700 hover:underline">Daftar di sini</Link></p>
      <p className="text-caption text-ink-muted">Ini tampilan contoh. Pakai password {PASSWORD_CONTOH}, atau klik salah satu tombol di atas.</p>
    </AuthShell>
  )
}
