import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, TextInput } from '../components/ui/Field'
import { Logo } from '../components/ui/Logo'
import { PageSkeleton } from '../components/ui/Skeleton'
import { PERAN, setAkses, useAkses } from '../lib/akses'
import { namaLayanan } from './bagikanAkses'

/** Halaman yang dibuka penerima dari tombol di email undangan. */
export function UndanganPage() {
  const { id } = useParams()
  const api = useApi()
  const navigate = useNavigate()
  const { data } = useAsync(async () => ({ services: await api.listServices(), me: await api.getCustomer() }), [api])
  const a = useAkses().diberi.find((x) => x.id === id)
  if (!data) return <main className="mx-auto max-w-lg p-6"><PageSkeleton /></main>
  const { services, me } = data
  const jawab = (terima: boolean) => {
    setAkses((s) => ({ diberi: s.diberi.map((x) => (x.id === id ? { ...x, status: terima ? 'aktif' : 'ditolak' } : x)), diterima: terima ? [...s.diterima, id!] : s.diterima }))
    if (terima) navigate('/akun/bagikan', { state: { tab: 'kelola' } })
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 p-4">
      <Logo variant="mark" className="size-10 rounded-xs" />
      <Card aria-labelledby="und-h" className="flex flex-col gap-4 p-6">
        {!a || a.status !== 'menunggu' ? (
          <>
            <h1 id="und-h" className="text-heading font-bold">{a?.status === 'ditolak' ? 'Undangan ditolak' : 'Undangan ini sudah tidak berlaku'}</h1>
            <p className="text-ink-secondary">{a?.status === 'ditolak' ? `Tidak ada akses yang dibuka. ${me.name} bisa mengundangmu lagi kapan saja.` : 'Minta pemilik akun mengirim undangan baru.'}</p>
            <div><LinkButton to="/" variant="secondary">Ke Beranda</LinkButton></div>
          </>
        ) : !a.punyaAkun ? (
          <AkunPenerima email={a.email} pemilik={me.name} peran={PERAN[a.peran].label} onSelesai={() => setAkses((s) => ({ diberi: s.diberi.map((x) => (x.id === id ? { ...x, punyaAkun: true } : x)) }))} />
        ) : (
          <>
            <div>
              <h1 id="und-h" className="text-heading font-bold">Konfirmasi akses akun</h1>
              <p className="mt-1 text-ink-secondary">Kamu ({a.email}) diundang untuk ikut mengurus akun ini sebagai <b>{PERAN[a.peran].label}</b>.</p>
            </div>
            <div className="rounded-md bg-surface-subtle px-4 py-3">
              <p className="text-caption text-ink-muted">Diberikan oleh</p>
              <p className="font-bold">{me.name}</p>
              <p className="text-caption text-ink-muted">{me.email}</p>
              <p className="mt-2 text-caption text-ink-muted">Layanan</p>
              <p className="font-semibold">{namaLayanan(a.layanan, services)}</p>
            </div>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {PERAN[a.peran].bisa.map((t) => <li key={t} className="flex items-center gap-2"><Check size={16} aria-hidden="true" className="text-success" />{t}</li>)}
              {PERAN[a.peran].tidak.map((t) => <li key={t} className="flex items-center gap-2 text-ink-muted"><X size={16} aria-hidden="true" />{t}</li>)}
            </ul>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => jawab(false)}>Tolak</Button>
              <Button variant="primary" onClick={() => jawab(true)}>Terima akses</Button>
            </div>
          </>
        )}
      </Card>
      <p className="text-center text-caption text-ink-muted">Contoh tampilan yang dilihat penerima undangan.</p>
    </main>
  )
}

/** Langkah sebelum konfirmasi: penerima daftar (atau masuk) memakai email yang diundang. */
function AkunPenerima({ email, pemilik, peran, onSelesai }: { email: string; pemilik: string; peran: string; onSelesai: () => void }) {
  const [daftar, setDaftar] = useState(true)
  const [nama, setNama] = useState('')
  const [sandi, setSandi] = useState('')
  const [err, setErr] = useState<{ nama?: string; sandi?: string }>({})
  const kirim = () => {
    const e = {
      nama: daftar && !nama.trim() ? 'Isi namamu, contoh: Budi Santoso.' : undefined,
      sandi: daftar && sandi.length < 8 ? 'Pakai minimal 8 karakter.' : !sandi ? 'Isi password akunmu.' : undefined,
    }
    setErr(e)
    if (!e.nama && !e.sandi) onSelesai()
  }
  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(e) => { e.preventDefault(); kirim() }}>
      <div>
        <h1 id="und-h" className="text-heading font-bold">{daftar ? 'Buat akun dulu' : 'Masuk dulu'}</h1>
        <p className="mt-1 text-ink-secondary">{pemilik} mengundang kamu sebagai <b>{peran}</b>. {daftar ? 'Daftar pakai email ini untuk melanjutkan.' : 'Masuk pakai email ini untuk melanjutkan.'}</p>
      </div>
      <Field id="p-email" label="Email"><TextInput id="p-email" type="email" autoComplete="username" value={email} readOnly /></Field>
      {daftar && <Field id="p-nama" label="Nama lengkap" error={err.nama}><TextInput id="p-nama" autoComplete="name" value={nama} invalid={!!err.nama} onChange={(e) => setNama(e.target.value)} /></Field>}
      <Field id="p-sandi" label={daftar ? 'Buat password' : 'Password'} error={err.sandi} hint={daftar ? 'Minimal 8 karakter.' : undefined}><TextInput id="p-sandi" type="password" autoComplete={daftar ? 'new-password' : 'current-password'} value={sandi} invalid={!!err.sandi} onChange={(e) => setSandi(e.target.value)} /></Field>
      <Button type="submit" variant="primary" className="w-full">{daftar ? 'Daftar dan lanjutkan' : 'Masuk dan lanjutkan'}</Button>
      <Button variant="ghost" onClick={() => { setDaftar(!daftar); setErr({}) }}>{daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}</Button>
    </form>
  )
}
