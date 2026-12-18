import { Bot, Eye, EyeOff, Fingerprint, Loader2, MessageSquareText, PenLine, Wand2, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { GitHubIcon, GoogleIcon } from '../components/art/BrandIcons'
import { Button } from '../components/ui/Button'
import { TextInput } from '../components/ui/Field'
import { ThemedLogo } from '../components/ui/Logo'
import { cn } from '../components/ui/cn'
import asisten from '../assets/masuk/asisten.png'
import builder from '../assets/masuk/builder.png'
import paket from '../assets/masuk/paket.png'
import tulis from '../assets/masuk/tulis.png'

/* Bagian bersama halaman Masuk dan Daftar. Semuanya simulasi (belum tersambung ke server). */

const SLIDE_MS = 5000
const SLIDES: { pill: string; icon: LucideIcon; judul: string; img: string }[] = [
  { pill: 'AI Builder', icon: Wand2, judul: 'Website jadi dalam menit', img: builder },
  { pill: 'Pemandu paket', icon: MessageSquareText, judul: 'Paket pas, tanpa bingung', img: paket },
  { pill: 'Tulis dengan AI', icon: PenLine, judul: 'Deskripsi produk beres', img: tulis },
  { pill: 'Asisten AI', icon: Bot, judul: 'Tanya, langsung dijawab', img: asisten },
]

/** Jalankan aksi setelah jeda singkat sambil menampilkan loading. Timer dibersihkan saat halaman ditutup. */
export function useJeda() {
  const [sibuk, setSibuk] = useState<string | null>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const jalan = (kunci: string, aksi: () => void, ms = 1000) => {
    setSibuk(kunci)
    timer.current = window.setTimeout(() => { setSibuk(null); aksi() }, ms)
  }
  return { sibuk, jalan }
}

export function Memuat({ label }: { label: string }) {
  return <><Loader2 size={18} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />{label}</>
}

/** Password dengan titik sebagai placeholder dan ikon mata untuk melihat isinya. */
export function PasswordInput({ id, invalid, ...rest }: { id: string; invalid?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'>) {
  const [lihat, setLihat] = useState(false)
  return (
    <div className="relative">
      <TextInput id={id} type={lihat ? 'text' : 'password'} placeholder="••••••••" invalid={invalid} className="pr-12" {...rest} />
      <button type="button" onClick={() => setLihat((v) => !v)} aria-label={lihat ? 'Sembunyikan password' : 'Tampilkan password'} aria-pressed={lihat} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-pill border-0 bg-transparent text-ink-muted hover:bg-hover hover:text-ink">
        {lihat ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </div>
  )
}

/** Tiga tombol masuk cepat: Google, GitHub, passkey. */
export function SsoRow({ sibuk, onPilih }: { sibuk: string | null; onPilih: (kunci: string) => void }) {
  const item = [
    { k: 'google', label: 'Google', icon: <GoogleIcon className="size-5" /> },
    { k: 'github', label: 'GitHub', icon: <GitHubIcon className="size-5" /> },
    { k: 'passkey', label: 'Passkey', icon: <Fingerprint size={20} aria-hidden="true" /> },
  ]
  return (
    <div className="grid grid-cols-3 gap-3">
      {item.map((s) => (
        <Button key={s.k} full size="lg" disabled={!!sibuk} onClick={() => onPilih(s.k)} className="justify-center normal-case">
          {sibuk === s.k ? <Loader2 size={18} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : s.icon}{s.label}
        </Button>
      ))}
    </div>
  )
}

export function Pemisah({ teks }: { teks: string }) {
  return (
    <div className="flex items-center gap-3 text-caption text-ink-muted" role="separator" aria-label={teks}>
      <span className="h-px flex-1 bg-line" />{teks}<span className="h-px flex-1 bg-line" />
    </div>
  )
}

/** Dua kolom: form di kiri, slider visual di kanan (disembunyikan di layar sempit). */
export function AuthShell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-surface p-3 text-ink">
      <div className="grid gap-3 lg:grid-cols-2">
        <section aria-label={label} className="flex flex-col justify-center gap-6 px-4 py-8 md:px-12">
          <div className="mx-auto flex w-full max-w-md flex-col gap-6 text-body-lg [&_input]:h-12 [&_label]:text-body-lg">
            <ThemedLogo className="h-8 w-auto self-start" />
            {children}
          </div>
        </section>
        <Slider />
      </div>
    </main>
  )
}

const BINTANG: { kelas: string; tunda: string }[] = [
  { kelas: 'left-[12%] top-[34%] size-2', tunda: '0s' },
  { kelas: 'right-[14%] top-[42%] size-3', tunda: '0.8s' },
  { kelas: 'left-[20%] bottom-[22%] size-2.5', tunda: '1.6s' },
  { kelas: 'right-[22%] bottom-[30%] size-2', tunda: '2.4s' },
]

/** Latar bergerak pelan: lingkaran konsentris, titik-titik, dan bintang kecil yang berkedip. */
function PolaLatar() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle,rgb(255_255_255/0.5)_1px,transparent_1.5px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_72%)]" />
      <svg viewBox="0 0 600 600" className="absolute left-1/2 top-[56%] size-[44rem] -translate-x-1/2 -translate-y-1/2 motion-safe:animate-[putar_80s_linear_infinite]" fill="none">
        {[120, 190, 260, 330].map((r, n) => <circle key={r} cx="300" cy="300" r={r} stroke="white" strokeOpacity={0.16 - n * 0.03} strokeDasharray={n % 2 ? '4 10' : undefined} />)}
        <circle cx="300" cy="110" r="6" fill="#F15A24" /><circle cx="560" cy="300" r="4" fill="#FDD0A7" /><circle cx="150" cy="490" r="5" fill="#F68D59" />
      </svg>
      {BINTANG.map((b) => <span key={b.kelas} style={{ animationDelay: b.tunda }} className={cn('absolute rounded-pill bg-brand-200 motion-safe:animate-[kedip_3.2s_ease-in-out_infinite]', b.kelas)} />)}
    </div>
  )
}

function Slider() {
  const [i, setI] = useState(0)
  const [jeda, setJeda] = useState(false)
  const [kurangiGerak] = useState(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (jeda || kurangiGerak) return
    const t = window.setTimeout(() => setI((n) => (n + 1) % SLIDES.length), SLIDE_MS)
    return () => window.clearTimeout(t)
  }, [i, jeda, kurangiGerak])
  return (
    <aside aria-label="Sorotan fitur AI" onMouseEnter={() => setJeda(true)} onMouseLeave={() => setJeda(false)} className="panel-gelap relative hidden min-h-[calc(100dvh-1.5rem)] overflow-hidden rounded-xl lg:block">
      <PolaLatar />
      {SLIDES.map((s, n) => {
        const aktif = n === i
        return (
          <div key={s.judul} aria-hidden={!aktif} className={cn('absolute inset-0 flex flex-col items-center justify-between gap-6 px-14 pb-24 pt-16 transition-opacity ease-out motion-reduce:transition-none', aktif ? 'opacity-100 duration-700 delay-300' : 'pointer-events-none opacity-0 duration-300')}>
            <div className={cn('flex flex-col items-center gap-4 text-center transition-all duration-700 ease-out motion-reduce:transition-none', aktif ? 'translate-y-0 opacity-100 delay-300' : '-translate-y-4 opacity-0')}>
              <span className="inline-flex w-fit items-center gap-2 rounded-pill border border-on-brand/25 bg-on-brand/10 px-3 py-1 text-body-lg font-semibold text-on-brand"><s.icon size={18} aria-hidden="true" />{s.pill}</span>
              <h2 className="m-0 whitespace-nowrap text-display font-bold tracking-tight text-on-brand">{s.judul}</h2>
            </div>
            <img src={s.img} alt="" className={cn('min-h-0 w-full max-w-lg flex-1 object-contain transition-all duration-1000 ease-out motion-reduce:transition-none', aktif ? 'translate-y-0 scale-100 rotate-0 motion-safe:animate-[melayang_6s_ease-in-out_infinite]' : 'translate-y-10 scale-90 -rotate-3')} />
          </div>
        )
      })}
      <div role="group" aria-label="Pilih sorotan" className="absolute inset-x-0 bottom-8 flex justify-center gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.judul} type="button" onClick={() => setI(n)} aria-label={`Tampilkan: ${s.judul}`} aria-current={n === i} className="relative h-2 w-[4.5rem] cursor-pointer overflow-hidden rounded-pill border-0 bg-on-brand/30 p-0">
            {n === i && <span key={i} style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: jeda ? 'paused' : 'running' }} className="absolute inset-y-0 left-0 w-full origin-left rounded-pill bg-on-brand motion-safe:animate-[isi-slide_linear_forwards]" />}
          </button>
        ))}
      </div>
    </aside>
  )
}
