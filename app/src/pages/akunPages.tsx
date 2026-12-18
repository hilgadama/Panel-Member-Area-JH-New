import { ArrowLeft, ArrowUpDown, Check, ChevronDown, Circle, Contact, FileKey, MapPin, Search, ShieldCheck, User, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import type { Announcement } from '../api/types'
import { useAsync } from '../api/useAsync'
import { GitHubIcon, GoogleIcon } from '../components/art/BrandIcons'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, Select, TextArea, TextInput } from '../components/ui/Field'
import { RadioOption } from '../components/ui/RadioOption'
import { PageSkeleton } from '../components/ui/Skeleton'
import { cn } from '../components/ui/cn'
import { UnderlineTabs } from '../components/ui/Tabs'
import { TitikKedip } from '../components/ui/TitikKedip'
import { useToast } from '../components/ui/Toast'
import { NEWS_TONE } from './HomeNotices'
import { METHODS } from './invoicePages'

/* ---------------- Informasi akun ---------------- */

function useCustomer() {
  const api = useApi()
  return useAsync(() => api.getCustomer(), [api]).data
}

export function ProfilKontakPage() {
  const toast = useToast()
  const c = useCustomer()
  if (!c) return <PageSkeleton />
  const [depan, ...belakang] = c.name.split(' ')
  return (
    <>
      <PageHeader title="Informasi akun" description="Data ini dipakai di akun, faktur, dan saat kami menghubungimu." />
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); toast.show('Perubahan profil tersimpan') }}>
        <Bagian id="pribadi-h" title="Informasi pribadi" icon={<User size={18} />}>
          <Field id="p-depan" label="Nama depan"><TextInput id="p-depan" defaultValue={depan} autoComplete="given-name" /></Field>
          <Field id="p-belakang" label="Nama belakang"><TextInput id="p-belakang" defaultValue={belakang.join(' ')} autoComplete="family-name" /></Field>
          <Field id="p-jenis" label="Jenis akun"><Select id="p-jenis" defaultValue="Perorangan"><option>Perorangan</option><option>Usaha</option></Select></Field>
          <Field id="p-usaha" label="Nama usaha" optional><TextInput id="p-usaha" placeholder="contoh: Toko Batik Sekar" autoComplete="organization" /></Field>
        </Bagian>
        <Bagian id="kontak-h" title="Informasi kontak" icon={<Contact size={18} />}>
          <div className="sm:col-span-2"><Field id="p-email" label="Email" hint="Faktur dan kabar layanan dikirim ke sini."><TextInput id="p-email" type="email" defaultValue={c.email} autoComplete="email" /></Field></div>
          <Field id="p-wa" label="Nomor WhatsApp" hint="Untuk notifikasi pembayaran dan bantuan CS."><TextInput id="p-wa" type="tel" defaultValue={c.phone} autoComplete="tel-national" /></Field>
          <Field id="p-telp" label="Nomor cadangan" optional><TextInput id="p-telp" type="tel" /></Field>
          <div className="sm:col-span-2">
            <Field id="p-password" label="Password">
              <div className="relative">
                <TextInput id="p-password" type="password" value="password" readOnly className="pr-20" />
                <Link to="/akun/password" aria-label="Edit password" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-pill px-3 py-1 font-bold text-brand-700 hover:bg-hover">Edit</Link>
              </div>
            </Field>
          </div>
        </Bagian>
        <Bagian id="alamat-h" title="Alamat" icon={<MapPin size={18} />}>
          <div className="sm:col-span-2"><Field id="p-alamat" label="Alamat lengkap" hint="Nama jalan, nomor rumah, RT dan RW."><TextArea id="p-alamat" autoComplete="street-address" /></Field></div>
          <Field id="p-negara" label="Negara"><Select id="p-negara" defaultValue="Indonesia"><option>Indonesia</option><option>Malaysia</option><option>Singapura</option></Select></Field>
          <Field id="p-provinsi" label="Provinsi"><TextInput id="p-provinsi" autoComplete="address-level1" /></Field>
          <Field id="p-kota" label="Kota atau kabupaten"><TextInput id="p-kota" autoComplete="address-level2" /></Field>
          <Field id="p-kecamatan" label="Kecamatan"><TextInput id="p-kecamatan" autoComplete="address-level3" /></Field>
          <Field id="p-pos" label="Kode pos"><TextInput id="p-pos" inputMode="numeric" autoComplete="postal-code" /></Field>
        </Bagian>
        <div><Button type="submit" variant="primary">Simpan perubahan</Button></div>
      </form>
    </>
  )
}

function Bagian({ id, title, icon, children }: { id: string; title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Card aria-labelledby={id}>
      <CardHeader id={id} title={title} icon={icon} />
      <div className="grid gap-4 border-t border-line p-5 sm:grid-cols-2">{children}</div>
    </Card>
  )
}

const AKUN_LUAR = [
  { id: 'google', label: 'Google', icon: GoogleIcon, hint: 'Masuk pakai akun Google-mu, sekali klik.' },
  { id: 'github', label: 'GitHub', icon: GitHubIcon, hint: 'Masuk pakai akun GitHub-mu, pas untuk developer.' },
]

export function HubungkanAkunPage() {
  const toast = useToast()
  const c = useCustomer()
  const [linked, setLinked] = useState<Record<string, boolean>>({})
  if (!c) return <PageSkeleton />
  return (
    <>
      <PageHeader title="Hubungkan akun" description="Masuk lebih cepat tanpa mengetik kata sandi." />
      <Card aria-label="Akun terhubung">
        {AKUN_LUAR.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 row-line px-5 py-3.5">
            <a.icon className="size-5 shrink-0" />
            <div className="min-w-48 flex-1"><b className="font-semibold">{a.label}</b><p className="text-caption text-ink-muted">{a.hint}</p></div>
            <div className="flex min-w-40 flex-1 flex-wrap items-center gap-2">
              <Badge tone={linked[a.id] ? 'ok' : 'neutral'} dot>{linked[a.id] ? 'Terhubung' : 'Belum terhubung'}</Badge>
              {linked[a.id] && <span className="text-caption text-ink-muted">{c.email}</span>}
            </div>
            <Button size="sm" variant="secondary" className="min-w-28" aria-label={`${linked[a.id] ? 'Putuskan' : 'Hubungkan'} ${a.label}`} onClick={() => { setLinked({ ...linked, [a.id]: !linked[a.id] }); toast.show(`Akun ${a.label} ${linked[a.id] ? 'diputus' : 'terhubung'}`) }}>{linked[a.id] ? 'Putuskan' : 'Hubungkan'}</Button>
          </div>
        ))}
      </Card>
    </>
  )
}

/* ---------------- Tagihan: metode dan data penagihan ---------------- */

export function MetodePembayaranPage() {
  const toast = useToast()
  const c = useCustomer()
  const [method, setMethod] = useState(METHODS[0].id)
  if (!c) return <PageSkeleton />
  return (
    <>
      <PageHeader title="Metode pembayaran" description="Pilih cara bayar yang paling sering kamu pakai." />
      <div role="radiogroup" aria-label="Metode utama" className="flex flex-col gap-3">
        {METHODS.map((m) => <RadioOption key={m.id} checked={method === m.id} onSelect={() => { setMethod(m.id); toast.show(`${m.title} jadi metode utama`) }} title={m.title} hint={m.hint} />)}
      </div>
    </>
  )
}

export function DataPenagihanPage() {
  const toast = useToast()
  const c = useCustomer()
  if (!c) return <PageSkeleton />
  return (
    <>
      <PageHeader title="Data penagihan" description="Data ini tercetak di faktur berikutnya." />
      <Card aria-label="Data penagihan">
        <form className="grid gap-4 p-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); toast.show('Data penagihan tersimpan') }}>
          <Field id="f-nama" label="Nama di faktur"><TextInput id="f-nama" defaultValue={c.name} /></Field>
          <Field id="f-npwp" label="NPWP" optional><TextInput id="f-npwp" inputMode="numeric" /></Field>
          <div className="sm:col-span-2"><Field id="f-alamat" label="Alamat"><TextArea id="f-alamat" autoComplete="street-address" /></Field></div>
          <div className="sm:col-span-2"><Button type="submit" variant="primary">Simpan perubahan</Button></div>
        </form>
      </Card>
    </>
  )
}

/* ---------------- Halaman bertab: satu menu, beberapa alamat ---------------- */

type TabHalaman = { id: string; label: string; isi: string }
const TAB_AKTIVITAS: TabHalaman[] = [
  { id: '/akun/aktivitas', label: 'Aktivitas akun', isi: 'Riwayat kejadian di akunmu.' },
  { id: '/akun/aktivitas/masuk', label: 'Riwayat masuk', isi: 'Perangkat yang sedang masuk dan riwayat masuk ke akunmu.' },
]

function HalamanBertab({ judul, tab, children }: { judul: string; tab: TabHalaman[]; children: ReactNode }) {
  const path = useLocation().pathname.replace(/(.)\/$/, '$1')
  const navigate = useNavigate()
  return (
    <>
      <PageHeader title={judul} />
      <Card aria-label={judul} className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line px-5 py-4">
          <UnderlineTabs label={`Bagian ${judul}`} value={path} onChange={(id) => navigate(id)} tabs={tab} />
          <p className="max-w-prose text-ink-muted">{tab.find((t) => t.id === path)?.isi}</p>
        </div>
        {children}
      </Card>
    </>
  )
}

/* ---------------- Ubah password ---------------- */

function UbahPassword() {
  const toast = useToast()
  const [pw, setPw] = useState({ old: '', next: '', again: '' })
  const [err, setErr] = useState<{ di: 'next' | 'again'; pesan: string }>()
  const syarat = [
    { label: 'Minimal 8 karakter', ok: pw.next.length >= 8 },
    { label: 'Ada huruf besar dan huruf kecil', ok: /[a-z]/.test(pw.next) && /[A-Z]/.test(pw.next) },
    { label: 'Ada angka', ok: /\d/.test(pw.next) },
    { label: 'Berbeda dengan password lama', ok: pw.next !== '' && pw.next !== pw.old },
    { label: 'Konfirmasi sama', ok: pw.next !== '' && pw.next === pw.again },
  ]
  const disarankan = { label: 'Disarankan: ada simbol, misalnya ! @ #', ok: /[^A-Za-z0-9]/.test(pw.next) }
  const change = () => {
    if (pw.next.length < 8) return setErr({ di: 'next', pesan: 'Password minimal 8 karakter.' })
    if (!syarat[1].ok) return setErr({ di: 'next', pesan: 'Tambahkan huruf besar dan huruf kecil.' })
    if (!syarat[2].ok) return setErr({ di: 'next', pesan: 'Tambahkan minimal satu angka.' })
    if (!syarat[3].ok) return setErr({ di: 'next', pesan: 'Pakai password yang berbeda dari password lama.' })
    if (pw.next !== pw.again) return setErr({ di: 'again', pesan: 'Konfirmasi belum sama. Ketik ulang password baru.' })
    setErr(undefined); setPw({ old: '', next: '', again: '' }); toast.show('Password berhasil diubah')
  }
  return (
    <>
      <CardHeader id="pw-h" icon={<FileKey size={22} />} polos title="Ubah password" description="Pakai minimal 8 karakter yang tidak kamu gunakan di tempat lain." />
        <div className="grid gap-6 border-t border-line p-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); change() }}>
          <Field id="pw-lama" label="Password lama"><TextInput id="pw-lama" type="password" autoComplete="current-password" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="pw-baru" label="Password baru" error={err?.di === 'next' ? err.pesan : undefined}><TextInput id="pw-baru" type="password" autoComplete="new-password" invalid={err?.di === 'next'} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
            <Field id="pw-ulang" label="Ulangi password baru" error={err?.di === 'again' ? err.pesan : undefined}><TextInput id="pw-ulang" type="password" autoComplete="new-password" invalid={err?.di === 'again'} value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></Field>
          </div>
          <div><Button type="submit" variant="secondary">Ubah password</Button></div>
        </form>
          <div className="self-start rounded-lg bg-surface-subtle p-4">
            <h2 className="font-semibold">Syarat password</h2>
            <ul aria-label="Syarat password" className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
              {[...syarat, disarankan].map((k) => (
                <li key={k.label} className={k.ok ? 'flex items-center gap-2 text-success' : 'flex items-center gap-2 text-ink-muted'}>
                  {k.ok ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}{k.label}<span className="sr-only">{k.ok ? ', terpenuhi' : ', belum'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
    </>
  )
}

/* ---------------- Keamanan (2FA dan password) ---------------- */

const KODE_2FA = '246810'
const PASSWORD_2FA = 'rahasia123'
const LANGKAH_2FA = [
  { judul: 'Klik Aktifkan', isi: 'Kami minta kamu memastikan dulu bahwa ini benar kamu.' },
  { judul: 'Masukkan password-mu', isi: 'Setelah cocok, kami kirim kode 6 angka ke email-mu.' },
  { judul: 'Masukkan kode dari email', isi: 'Begitu kodenya cocok, verifikasi 2 langkah langsung aktif.' },
]

/** d•••••@contoh.com: cukup untuk dikenali, tanpa membuka seluruh alamat. */
function samarkanEmail(email: string) {
  const [nama = '', domain = ''] = email.split('@')
  return `${nama.slice(0, 1)}${'•'.repeat(Math.max(nama.length - 1, 3))}@${domain}`
}

export function VerifikasiPage() {
  const toast = useToast()
  const c = useCustomer()
  const [aktif, setAktif] = useState(false)
  const [buka, setBuka] = useState<'pasang' | 'matikan' | null>(null)
  const [langkah, setLangkah] = useState<1 | 2>(1)
  const [pw, setPw] = useState('')
  const [kode, setKode] = useState('')
  const [err, setErr] = useState('')
  const [detik, setDetik] = useState(0)
  // /akun/password membuka halaman yang sama, langsung di bagian password.
  const bagianPassword = useLocation().pathname.startsWith('/akun/password')
  const siap = !!c
  const passwordRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (siap && bagianPassword) passwordRef.current?.scrollIntoView?.({ block: 'start' }) }, [siap, bagianPassword])
  // Hitungan mundur sebelum kode boleh dikirim ulang.
  useEffect(() => {
    if (detik <= 0) return
    const t = setTimeout(() => setDetik((d) => d - 1), 1000)
    return () => clearTimeout(t)
  }, [detik])
  if (!c) return <PageSkeleton />
  const tutup = () => { setBuka(null); setLangkah(1); setPw(''); setKode(''); setErr(''); setDetik(0) }
  const cekPassword = () => {
    if (pw !== PASSWORD_2FA) { setErr('Password belum cocok. Ketik ulang dengan teliti.'); return false }
    setErr(''); return true
  }
  const kirimKode = () => { if (cekPassword()) { setLangkah(2); setDetik(60) } }
  const aktifkan = () => {
    if (kode.trim() !== KODE_2FA) return setErr('Kode belum cocok. Cek email terbaru, atau kirim ulang.')
    setAktif(true); tutup(); toast.show(`Verifikasi 2 langkah aktif. Kami kirim email ke ${c.email} (contoh)`)
  }
  const matikan = () => {
    if (!cekPassword()) return
    setAktif(false); tutup(); toast.show(`Verifikasi 2 langkah dimatikan. Kami kirim email ke ${c.email} (contoh)`)
  }
  return (
    <>
      <PageHeader title="Keamanan" />
      <Card aria-label="Verifikasi 2 langkah">
      <section aria-labelledby="2fa-h" className="flex flex-wrap items-center gap-4 p-5">
        <ShieldCheck size={28} aria-hidden="true" className="shrink-0 text-brand-500" />
        <div className="min-w-56 flex-1">
          <h2 id="2fa-h" className="flex flex-wrap items-center gap-2 text-title font-semibold">Verifikasi lewat email (2FA){aktif && <Badge tone="ok" dot>Aktif</Badge>}</h2>
          <p className="text-ink-muted">Setiap kali masuk, kami kirim kode 6 angka ke email-mu. Akunmu tetap aman walaupun password diketahui orang lain.</p>
        </div>
        {aktif
          ? <Button variant="secondary" aria-label="Matikan verifikasi 2 langkah" onClick={() => setBuka('matikan')}>Matikan</Button>
          : <span className="relative flex"><Button variant="primary" aria-label="Aktifkan verifikasi 2 langkah" onClick={() => setBuka('pasang')}>Aktifkan</Button><TitikKedip /></span>}
      </section>

      <section aria-label="Cara kerjanya" className="border-t border-line p-5">
        <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
          {LANGKAH_2FA.map((l, i) => (
            <li key={l.judul} className="flex gap-3">
              <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-pill bg-brand-50 text-caption-strong font-bold text-brand-700">{i + 1}</span>
              <span><b className="block text-title font-semibold">{l.judul}</b><span className="text-body text-ink-muted">{l.isi}</span></span>
            </li>
          ))}
        </ol>
      </section>
      </Card>

      <div ref={passwordRef} className="mt-4 scroll-mt-4">
        <Card aria-labelledby="pw-h"><UbahPassword /></Card>
      </div>

      <Dialog open={buka === 'pasang'} title="Aktifkan verifikasi 2 langkah"
        description={langkah === 1 ? 'Langkah 1 dari 2. Masukkan password-mu, lalu kami kirim kode ke email.' : `Langkah 2 dari 2. Kami mengirim 6 angka ke ${samarkanEmail(c.email)}.`} onClose={tutup}
        footer={langkah === 1
          ? <><Button variant="ghost" onClick={tutup}>Batal</Button><Button variant="primary" onClick={kirimKode}>Kirim kode</Button></>
          : <><Button variant="ghost" onClick={() => { setLangkah(1); setKode(''); setErr('') }}>Kembali</Button><Button variant="primary" onClick={aktifkan}>Aktifkan</Button></>}>
        {langkah === 1 ? (
          <form className="flex flex-col gap-3 pb-1" onSubmit={(e) => { e.preventDefault(); kirimKode() }}>
            <Field id="fa-pw" label="Password" error={err} hint={`Password contoh: ${PASSWORD_2FA}`}><TextInput id="fa-pw" type="password" autoComplete="current-password" value={pw} invalid={!!err} onChange={(e) => { setPw(e.target.value); setErr('') }} /></Field>
          </form>
        ) : (
          <form className="flex flex-col gap-3 pb-1" onSubmit={(e) => { e.preventDefault(); aktifkan() }}>
            <Field id="fa-kode" label="Kode dari email" error={err} hint={`Kode contoh: ${KODE_2FA}`}><TextInput id="fa-kode" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={kode} invalid={!!err} onChange={(e) => { setKode(e.target.value); setErr('') }} /></Field>
            <div><Button size="sm" variant="ghost" disabled={detik > 0} onClick={() => { setDetik(60); toast.show('Kode baru dikirim (contoh)') }}>{detik > 0 ? `Kirim ulang kode (${detik} detik)` : 'Kirim ulang kode'}</Button></div>
          </form>
        )}
      </Dialog>
      <Dialog open={buka === 'matikan'} title="Matikan verifikasi 2 langkah?" description="Setelah dimatikan, masuk ke akunmu cukup dengan password. Masukkan password-mu untuk melanjutkan." onClose={tutup}
        footer={<><Button variant="ghost" onClick={tutup}>Batal</Button><Button variant="danger" onClick={matikan}>Matikan</Button></>}>
        <form className="flex flex-col gap-3 pb-1" onSubmit={(e) => { e.preventDefault(); matikan() }}>
          <Field id="fa-pw-off" label="Password" error={err} hint={`Password contoh: ${PASSWORD_2FA}`}><TextInput id="fa-pw-off" type="password" autoComplete="current-password" value={pw} invalid={!!err} onChange={(e) => { setPw(e.target.value); setErr('') }} /></Field>
        </form>
      </Dialog>
    </>
  )
}

/* ---------------- Aktivitas, Pengumuman ---------------- */

type Sesi = { id: string; device: string; place: string; current: boolean }

function PerangkatAktif({ awal }: { awal: Sesi[] }) {
  const toast = useToast()
  const [rows, setRows] = useState(awal)
  return (
    <section aria-labelledby="perangkat-h">
      <h2 id="perangkat-h" className="px-5 pb-1 pt-4 text-title font-semibold">Perangkat aktif</h2>
      {rows.map((s) => (
        <div key={s.id} className="flex flex-wrap items-center gap-3 row-line px-5 py-3.5">
          <div className="min-w-48 flex-1"><b className="font-semibold">{s.device}</b><p className="text-caption text-ink-muted">{s.place}</p></div>
          {s.current ? <Badge tone="ok" dot>Perangkat ini</Badge> : <Button size="sm" variant="secondary" aria-label={`Keluarkan ${s.device}`} onClick={() => { setRows(rows.filter((x) => x.id !== s.id)); toast.show(`${s.device} dikeluarkan`) }}>Keluarkan</Button>}
        </div>
      ))}
      <p className="px-5 pb-4 pt-2 text-caption text-ink-muted">Ada perangkat yang tidak kamu kenal? <Link to="/akun/password" className="font-bold text-brand-700 hover:underline">Ubah password</Link></p>
    </section>
  )
}

export function AktivitasPage({ hanyaMasuk = false }: { hanyaMasuk?: boolean }) {
  const api = useApi()
  const { data } = useAsync(async () => ({ aktivitas: await api.listActivity(), sesi: await api.listSessions() }), [api])
  if (!data) return <PageSkeleton />
  const rows = hanyaMasuk ? data.aktivitas.filter((a) => /masuk/i.test(a.text)) : data.aktivitas
  const daftar = <ul className="m-0 list-none p-0">{rows.map((a) => <li key={a.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 row-line px-5 py-3.5"><span>{a.text}</span><span className="text-caption text-ink-muted">{a.at}</span></li>)}</ul>
  return (
    <HalamanBertab judul="Aktivitas akun" tab={TAB_AKTIVITAS}>
      {hanyaMasuk ? (
        <>
          <PerangkatAktif awal={data.sesi} />
          <section aria-labelledby="riwayat-h" className="border-t border-line">
            <h2 id="riwayat-h" className="px-5 pb-1 pt-4 text-title font-semibold">Riwayat masuk</h2>
            {daftar}
          </section>
        </>
      ) : daftar}
    </HalamanBertab>
  )
}

const KATEGORI = [
  { id: 'semua', label: 'Semua', badges: null },
  { id: 'pemeliharaan', label: 'Pemeliharaan', badges: ['Pemeliharaan'] },
  { id: 'harga', label: 'Harga dan lisensi', badges: ['Harga', 'Lisensi'] },
  { id: 'produk', label: 'Produk baru', badges: ['Baru'] },
]

const URUTAN = { terbaru: 'Terbaru', terlama: 'Terlama' }

/** Tombol pilihan kecil: jenis dan urutan pengumuman. */
function Pilih({ label, nilai, opsi, onChange, icon }: { label: string; nilai: string; opsi: Record<string, string>; onChange: (v: string) => void; icon?: ReactNode }) {
  return (
    <Dropdown bare label={label} panelClassName="min-w-48" triggerClassName="flex h-9 cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3 font-semibold text-ink hover:bg-hover"
      trigger={<>{icon}{opsi[nilai]}<ChevronDown size={16} aria-hidden="true" className="text-ink-muted" /></>}>
      {(close) => Object.entries(opsi).map(([k, v]) => (
        <button key={k} type="button" role="menuitemradio" aria-checked={nilai === k} onClick={() => { onChange(k); close() }} className="flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-sm border-0 bg-transparent px-2.5 text-left font-semibold text-ink hover:bg-hover">
          {v}{nilai === k && <Check size={16} aria-hidden="true" />}
        </button>
      ))}
    </Dropdown>
  )
}

const BULAN: Record<string, string> = { Jan: 'Januari', Feb: 'Februari', Mar: 'Maret', Apr: 'April', Mei: 'Mei', Jun: 'Juni', Jul: 'Juli', Agu: 'Agustus', Sep: 'September', Okt: 'Oktober', Nov: 'November', Des: 'Desember' }
/** "5 Des 2026" → "Desember 2026". */
function bulanPanjang(tanggal: string) {
  const [, b, t] = tanggal.split(' ')
  return `${BULAN[b] ?? b} ${t}`
}

/** Daftar penuh dulu; setelah satu dipilih jadi dua kolom. Di layar sempit tampil bergantian. */
export function PengumumanPage() {
  const api = useApi()
  const navigate = useNavigate()
  const { id } = useParams()
  const { data } = useAsync(() => api.listAnnouncements(), [api])
  const [filter, setFilter] = useState('semua')
  const [urutan, setUrutan] = useState('terbaru')
  const [cari, setCari] = useState('')
  if (!data) return <PageSkeleton />
  const badges = KATEGORI.find((k) => k.id === filter)!.badges
  const kata = cari.trim().toLowerCase()
  const saring = data.filter((a) => (!badges || badges.includes(a.badge)) && (!kata || `${a.title} ${a.detail ?? ''}`.toLowerCase().includes(kata)))
  // Data sudah datang dari yang terbaru.
  const rows = urutan === 'terbaru' ? saring : [...saring].reverse()
  const kabar = data.find((a) => a.id === id)
  // Kelompok per bulan, mengikuti urutan yang dipilih.
  const kelompok: { bulan: string; isi: Announcement[] }[] = []
  for (const a of rows) {
    const bulan = bulanPanjang(a.date)
    const akhir = kelompok[kelompok.length - 1]
    if (akhir?.bulan === bulan) akhir.isi.push(a)
    else kelompok.push({ bulan, isi: [a] })
  }
  return (
    <>
      <PageHeader title="Pengumuman" />
      {id && <div className="mb-2 lg:hidden"><Button variant="ghost" size="sm" onClick={() => navigate('/akun/pengumuman')}><ArrowLeft size={16} aria-hidden="true" />Kembali</Button></div>}
      <div className={cn('flex flex-col items-start lg:flex-row', id && 'gap-4')}>
        <Card aria-label="Daftar pengumuman" className={cn('w-full shrink-0 overflow-hidden transition-[width] duration-250 ease-out motion-reduce:transition-none', id && 'max-lg:hidden lg:w-88')}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            {/* Daftar penuh: semua jenis terlihat. Daftar menyempit: jadi dropdown. */}
            {id ? <Pilih label="Jenis pengumuman" nilai={filter} onChange={setFilter} opsi={Object.fromEntries(KATEGORI.map((k) => [k.id, k.label]))} /> : (
              <div role="group" aria-label="Jenis pengumuman" className="flex flex-wrap gap-2">
                {KATEGORI.map((k) => (
                  <button key={k.id} type="button" aria-pressed={filter === k.id} onClick={() => setFilter(k.id)} className={cn('h-9 cursor-pointer rounded-pill border px-3 font-semibold transition-colors motion-reduce:transition-none', filter === k.id ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line bg-surface text-ink hover:bg-hover')}>{k.label}</button>
                ))}
              </div>
            )}
            <Pilih label="Urutkan" nilai={urutan} onChange={setUrutan} opsi={URUTAN} icon={<ArrowUpDown size={16} aria-hidden="true" />} />
          </div>
          <div className="relative border-b border-line px-4 py-3">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 text-ink-muted" />
            <TextInput type="search" aria-label="Cari pengumuman" placeholder="Cari judul atau isi pengumuman" value={cari} onChange={(e) => setCari(e.target.value)} className="!pl-10" />
          </div>
          {rows.length === 0 ? <p className="px-5 py-8 text-center text-ink-muted">{kata ? `Tidak ada pengumuman yang cocok dengan "${cari.trim()}". Coba kata lain atau pilih Semua.` : 'Belum ada pengumuman di sini.'}</p> : (
            <div className="max-h-[70vh] overflow-y-auto">
              {kelompok.map((g) => (
              <section key={g.bulan} aria-label={g.bulan}>
                <h2 className="sticky top-0 z-10 m-0 border-b border-line bg-surface-subtle px-4 py-2 text-caption-strong font-bold text-ink-muted">{g.bulan}</h2>
            <ul className="m-0 list-none p-0">
              {g.isi.map((a) => {
                const dipilih = a.id === kabar?.id
                return (
                  <li key={a.id} className="row-line">
                    <Link to={`/akun/pengumuman/${a.id}`} aria-current={dipilih ? 'page' : undefined} className={cn('flex flex-col items-start gap-1 border-l-3 px-4 py-3.5 transition-colors motion-reduce:transition-none', dipilih ? 'border-transparent hover:bg-hover lg:border-brand-500 lg:bg-brand-50' : 'border-transparent hover:bg-hover')}>
                      <span className="flex items-center gap-2"><Badge tone={NEWS_TONE[a.badge]}>{a.badge}</Badge><span className="text-caption text-ink-muted">{a.date}</span></span>
                      <b className="text-body-lg font-semibold text-ink">{a.title}</b>
                      {a.detail && <span className="line-clamp-3 text-body text-ink-muted">{a.detail}</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
              </section>
              ))}
            </div>
          )}
        </Card>
        {kabar ? (
          <Card aria-label="Isi pengumuman" className="relative w-full flex-1 overflow-hidden motion-safe:animate-[kabar-masuk_250ms_ease-out]">
            <Link to="/akun/pengumuman" aria-label="Tutup pengumuman" title="Tutup" className="absolute right-3 top-3 grid size-9 place-items-center rounded-sm text-ink-muted hover:bg-hover hover:text-ink max-lg:hidden"><X size={18} aria-hidden="true" /></Link>
            {/* Lebar minimum menjaga teks tidak terlipat sempit selama daftar masih menyusut. */}
            <article key={kabar.id} className="px-5 py-6 pr-14 md:px-8 md:pr-14 lg:min-w-96 motion-safe:animate-[kabar-pudar_250ms_ease-out]">
              <div className="flex flex-col gap-5">
                <header className="flex flex-col gap-2">
                  <span className="flex items-center gap-2"><Badge tone={NEWS_TONE[kabar.badge]}>{kabar.badge}</Badge><span className="text-caption text-ink-muted">{kabar.date}</span></span>
                  <h2 className="text-display-mobile font-bold tracking-tight">{kabar.title}</h2>
                </header>
                {kabar.body?.map((b, i) => (
                  <section key={i} className="flex flex-col gap-1.5">
                    {b.judul && <h3 className="text-body-lg font-semibold">{b.judul}</h3>}
                    <p className="text-body-lg text-ink-secondary">{b.teks}</p>
                  </section>
                ))}
              </div>
            </article>
          </Card>
        ) : id && (
          <Card aria-label="Pengumuman tidak ditemukan"><p className="px-5 py-8 text-center text-ink-muted">Pengumuman ini sudah tidak tersedia. <Link to="/akun/pengumuman" className="font-bold text-brand-700 hover:underline">Lihat semua pengumuman</Link></p></Card>
        )}
      </div>
    </>
  )
}
