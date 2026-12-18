import { Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { Service } from '../api/types'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, Select, TextInput } from '../components/ui/Field'
import { RadioOption } from '../components/ui/RadioOption'
import { useToast } from '../components/ui/Toast'
import { cn } from '../components/ui/cn'
import { PERAN, setAkses, type Akses, type Peran } from '../lib/akses'

export const emailValid = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim())
const KODE_CONTOH = '246810'

export type Arah = 'undang' | 'kelola'
type AksesDiberi = { id: string; email: string; peran: Peran; layanan: NonNullable<Akses['layanan']> }
export const ARAH: Record<Arah, { label: string; tombol: string; panjang: string }> = {
  kelola: { label: 'Akses ke akun lain', tombol: 'Minta akses', panjang: 'Perlu mengurus akun orang lain? Kirim permintaan lewat email, lalu tunggu pemiliknya setuju.' },
  undang: { label: 'Akses ke akunmu', tombol: 'Beri akses', panjang: 'Butuh bantuan mengurus website? Beri akses lewat email, tanpa berbagi password.' },
}
const PERAN_DIMINTA: Record<Peran, string> = { admin: 'Mengurus layanan, melihat tagihan, dan membayar.', pengelola: 'Mengurus layanan saja, tanpa tagihan.' }

/** Satu pop up untuk dua arah, mengikuti tab yang dibuka. Mengundang orang dipastikan dulu dengan kode dari email pemilik. */
export function TambahAksesDialog({ arah, services, pemilikEmail, onClose, onTerkirim }: { arah: Arah; services: Service[]; pemilikEmail: string; onClose: () => void; onTerkirim: (id: string) => void }) {
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [peran, setPeran] = useState<Peran>('pengelola')
  const [layanan, setLayanan] = useState<'semua' | string[]>('semua')
  const [verifikasi, setVerifikasi] = useState(false)
  const [err, setErr] = useState<{ email?: string; layanan?: string }>({})
  const undang = arah === 'undang'

  const lanjut = () => {
    const e = {
      email: emailValid(email) ? undefined : 'Isi email lengkap, contoh: budi@gmail.com.',
      layanan: undang && layanan !== 'semua' && layanan.length === 0 ? 'Pilih minimal satu layanan.' : undefined,
    }
    setErr(e)
    if (e.email || e.layanan) return
    if (undang) return setVerifikasi(true)
    setAkses((s) => ({ diminta: [...s.diminta, { id: `m-${Date.now()}`, email: email.trim(), peran, status: 'menunggu' }] }))
    toast.show(`Permintaan dikirim ke ${email.trim()} (contoh)`)
    onClose()
  }
  const konfirmasi = () => {
    const id = `u-${Date.now()}`
    setAkses((s) => ({ diberi: [...s.diberi, { id, email: email.trim(), peran, layanan, status: 'menunggu' }] }))
    onTerkirim(id)
    onClose()
  }

  if (verifikasi) return <LangkahKode pemilikEmail={pemilikEmail} onKembali={() => setVerifikasi(false)} onCocok={konfirmasi} onClose={onClose} />

  return (
    <Dialog open wide title={ARAH[arah].tombol} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={lanjut}>{undang ? 'Kirim undangan' : 'Kirim permintaan'}</Button></>}>
      <form className="flex flex-col gap-5 pb-1" noValidate onSubmit={(e) => { e.preventDefault(); lanjut() }}>
        <Field id="u-email" label={undang ? 'Siapa yang ingin kamu undang?' : 'Akun siapa yang ingin kamu kelola?'} error={err.email}><TextInput id="u-email" type="email" placeholder="Tulis emailnya, misalnya budi@gmail.com" value={email} invalid={!!err.email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Pilihan judul={undang ? 'Apa perannya di timmu?' : 'Peran apa yang kamu minta?'} value={peran} onChange={setPeran}
          opsi={{ admin: { label: PERAN.admin.label, hint: undang ? PERAN.admin.hint : PERAN_DIMINTA.admin }, pengelola: { label: PERAN.pengelola.label, hint: undang ? PERAN.pengelola.hint : PERAN_DIMINTA.pengelola } }} />
        {undang && <Cakupan services={services} value={layanan} error={err.layanan} onChange={(v) => { setLayanan(v); setErr({ ...err, layanan: undefined }) }} />}
      </form>
    </Dialog>
  )
}

/** Pastikan pemilik akun dengan kode dari emailnya. */
function LangkahKode({ pemilikEmail, onKembali, onCocok, onClose }: { pemilikEmail: string; onKembali: () => void; onCocok: () => void; onClose: () => void }) {
  const toast = useToast()
  const [kode, setKode] = useState('')
  const [err, setErr] = useState<string>()
  const konfirmasi = () => {
    if (kode.trim() !== KODE_CONTOH) return setErr('Kode belum cocok. Cek email terbaru, atau kirim ulang.')
    onCocok()
  }
  return (
    <Dialog open title="Masukkan kode" description={`Kami mengirim 6 angka ke ${pemilikEmail} untuk memastikan ini kamu.`} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onKembali}>Kembali</Button><Button variant="primary" onClick={konfirmasi}>Konfirmasi</Button></>}>
      <form className="flex flex-col gap-3 pb-1" onSubmit={(e) => { e.preventDefault(); konfirmasi() }}>
        <Field id="u-kode" label="Kode dari email" error={err} hint={`Kode contoh: ${KODE_CONTOH}`}><TextInput id="u-kode" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={kode} invalid={!!err} onChange={(e) => setKode(e.target.value)} /></Field>
        <div><Button size="sm" variant="ghost" onClick={() => toast.show('Kode baru dikirim (contoh)')}>Kirim ulang kode</Button></div>
      </form>
    </Dialog>
  )
}

function Cakupan({ services, value, error, onChange }: { services: Service[]; value: 'semua' | string[]; error?: string; onChange: (v: 'semua' | string[]) => void }) {
  return (
    <>
      <Field id="u-cakupan" label="Layanan apa saja yang bisa dia akses?">
        <Select id="u-cakupan" value={value === 'semua' ? 'semua' : 'tertentu'} onChange={(e) => onChange(e.target.value === 'semua' ? 'semua' : [])}>
          <option value="semua">Semua layanan</option>
          <option value="tertentu">Layanan tertentu</option>
        </Select>
      </Field>
      {value !== 'semua' && (
        <div className="flex flex-col gap-1.5">
          <b className="text-label font-semibold">Pilih layanannya</b>
          <PilihLayanan services={services} value={value} onChange={onChange} />
          {error && <p role="alert" className="text-caption text-critical">{error}</p>}
        </div>
      )}
    </>
  )
}

/** Ganti peran dan layanan orang yang sudah diberi akses. Naik ke Admin dipastikan dulu dengan kode. */
export function UbahAksesDialog({ akses, services, pemilikEmail, onClose }: { akses: AksesDiberi; services: Service[]; pemilikEmail: string; onClose: () => void }) {
  const toast = useToast()
  const [peran, setPeran] = useState<Peran>(akses.peran)
  const [layanan, setLayanan] = useState<'semua' | string[]>(akses.layanan)
  const [err, setErr] = useState<string>()
  const [verifikasi, setVerifikasi] = useState(false)
  const jadiAdmin = peran === 'admin' && akses.peran !== 'admin'
  const terapkan = () => {
    setAkses((s) => ({ diberi: s.diberi.map((a) => (a.id === akses.id ? { ...a, peran, layanan } : a)) }))
    toast.show(`Akses ${akses.email} diperbarui`)
    onClose()
  }
  const simpan = () => {
    if (layanan !== 'semua' && layanan.length === 0) return setErr('Pilih minimal satu layanan.')
    if (jadiAdmin) return setVerifikasi(true)
    terapkan()
  }
  if (verifikasi) return <LangkahKode pemilikEmail={pemilikEmail} onKembali={() => setVerifikasi(false)} onCocok={terapkan} onClose={onClose} />
  return (
    <Dialog open wide title="Edit akses" description={akses.email} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" onClick={simpan}>Simpan</Button></>}>
      <div className="flex flex-col gap-5 pb-1">
        <Pilihan judul="Apa perannya di timmu?" value={peran} onChange={setPeran} opsi={{ admin: PERAN.admin, pengelola: PERAN.pengelola }} />
        <Cakupan services={services} value={layanan} error={err} onChange={(v) => { setLayanan(v); setErr(undefined) }} />
      </div>
    </Dialog>
  )
}

function Pilihan<T extends string>({ judul, opsi, value, onChange }: { judul: string; opsi: Record<T, { label: string; hint: string }>; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={judul} className="flex flex-col gap-1.5">
      <b className="text-label font-semibold">{judul}</b>
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(opsi) as T[]).map((k) => <RadioOption key={k} checked={value === k} onSelect={() => onChange(k)} title={opsi[k].label} hint={opsi[k].hint} />)}
      </div>
    </div>
  )
}

/** Dropdown untuk mencentang satu atau beberapa layanan. */
function PilihLayanan({ services, value, onChange }: { services: Service[]; value: string[]; onChange: (v: string[]) => void }) {
  const ringkas = value.length === 0 ? 'Klik untuk memilih layanan' : value.length === 1 ? services.find((s) => s.id === value[0])?.name : `${value.length} layanan dipilih`
  return (
    <Dropdown bare label="Pilih layanannya" panelClassName="w-96 max-w-[calc(100vw-2rem)]"
      triggerClassName="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-pill border border-line bg-surface px-4 text-left text-ink max-md:h-12"
      trigger={<><span className="truncate">{ringkas}</span><ChevronDown size={16} aria-hidden="true" className="shrink-0 text-ink-muted" /></>}>
      {() => (
        <div className="flex max-h-64 flex-col overflow-y-auto">
          {services.map((s) => {
            const dipilih = value.includes(s.id)
            return (
              <button key={s.id} type="button" role="menuitemcheckbox" aria-checked={dipilih} onClick={() => onChange(dipilih ? value.filter((x) => x !== s.id) : [...value, s.id])} className="flex w-full shrink-0 cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left hover:bg-hover">
                <span aria-hidden="true" className={cn('grid size-4.5 shrink-0 place-items-center rounded-xs border', dipilih ? 'border-brand-500 bg-brand-500 text-on-brand' : 'border-line-strong bg-surface')}>{dipilih && <Check size={12} strokeWidth={3} />}</span>
                <span className="min-w-0"><b className="block truncate font-semibold">{s.name}</b><span className="block truncate text-caption text-ink-muted">{s.meta}</span></span>
              </button>
            )
          })}
        </div>
      )}
    </Dropdown>
  )
}
