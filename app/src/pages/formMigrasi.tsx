import { useState } from 'react'
import { Field, TextInput } from '../components/ui/Field'

const KOSONG = { url: '', user: '', sandi: '' }

/** Isian migrasi: alamat website lama dan login cPanel hosting lama. Login hanya dipakai di formulir, tidak disimpan. */
export function useFormMigrasi() {
  const [isi, setIsi] = useState(KOSONG)
  const [salah, setSalah] = useState<Partial<typeof KOSONG>>({})
  const ubah = (k: keyof typeof KOSONG, v: string) => { setIsi((x) => ({ ...x, [k]: v })); setSalah((x) => ({ ...x, [k]: undefined })) }
  return {
    isi, salah, ubah,
    reset: () => { setIsi(KOSONG); setSalah({}) },
    cek: () => {
      const e = {
        url: isi.url.trim() ? undefined : 'Isi alamat website lama dulu.',
        user: isi.user.trim() ? undefined : 'Isi username cPanel dulu.',
        sandi: isi.sandi ? undefined : 'Isi password cPanel dulu.',
      }
      setSalah(e)
      return !e.url && !e.user && !e.sandi
    },
  }
}

export function IsianMigrasi({ form }: { form: ReturnType<typeof useFormMigrasi> }) {
  const { isi, salah, ubah } = form
  return (
    <>
      <div className="sm:col-span-2"><Field id="mig-url" label="Alamat website lama" error={salah.url} hint="Contoh: tokolama.com"><TextInput id="mig-url" value={isi.url} invalid={!!salah.url} onChange={(e) => ubah('url', e.target.value)} /></Field></div>
      <Field id="mig-user" label="Username cPanel lama" error={salah.user}><TextInput id="mig-user" autoComplete="off" value={isi.user} invalid={!!salah.user} onChange={(e) => ubah('user', e.target.value)} /></Field>
      <Field id="mig-sandi" label="Password cPanel lama" error={salah.sandi}><TextInput id="mig-sandi" type="password" autoComplete="off" value={isi.sandi} invalid={!!salah.sandi} onChange={(e) => ubah('sandi', e.target.value)} /></Field>
    </>
  )
}
