import { Check, ChevronDown, Lock, LogOut, UserRoundCog, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { LinkButton } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { PageSkeleton } from '../components/ui/Skeleton'
import { inisial, PERAN, setAkses, useAkses, useMengelola, type Akses } from '../lib/akses'
import { formatRupiah } from '../lib/format'
import { Ringkasan } from './Ringkasan'

const KUNCI_MASUK = 'jh-kelola-masuk'

/** Layar singkat saat baru masuk ke akun orang lain; tidak diulang saat halaman dimuat ulang. */
function TransisiMasuk({ id, nama }: { id: string; nama: string }) {
  const [tampil, setTampil] = useState(() => sessionStorage.getItem(KUNCI_MASUK) !== id)
  useEffect(() => {
    if (!tampil) return
    sessionStorage.setItem(KUNCI_MASUK, id)
    const t = window.setTimeout(() => setTampil(false), 1400)
    return () => window.clearTimeout(t)
  }, [id, tampil])
  if (!tampil) return null
  return (
    <div role="status" className="layar-masuk pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-canvas">
      <span aria-hidden="true" className="grid size-20 place-items-center rounded-pill bg-brand-500 text-page font-bold text-on-brand shadow-overlay motion-safe:animate-[masuk-profil_800ms_ease-out_both]">{inisial(nama)}</span>
      <p className="text-title font-semibold">Masuk ke akun {nama}…</p>
    </div>
  )
}

/** Penanda melayang: hover atau fokus untuk mengintip, klik untuk menahannya tetap terbuka. */
function Pulau({ children }: { children: (buka: boolean, alih: () => void) => ReactNode }) {
  const [intip, setIntip] = useState(false)
  const [tahan, setTahan] = useState(false)
  return (
    <div role="region" aria-label="Akun yang dikelola" onPointerEnter={(e) => e.pointerType === 'mouse' && setIntip(true)} onPointerLeave={() => setIntip(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setIntip(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIntip(false)}
      onKeyDown={(e) => { if (e.key === 'Escape') { setTahan(false); setIntip(false) } }}
      className={cn('fixed left-1/2 top-0 z-40 w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 motion-safe:animate-[turun_600ms_cubic-bezier(0.2,0.9,0.3,1.3)_both]', (intip || tahan) && 'pt-2')}>
      {/* Tertutup: tab di tepi atas. Jarak pt-2 ikut jadi area hover supaya tidak berkedip saat terbuka. */}
      <div className={cn('flex items-center text-sidebar-ink', (intip || tahan) && 'rounded-pill bg-sidebar p-1 shadow-overlay')}>
        {children(intip || tahan, () => { setTahan((t) => !t); setIntip(false) })}
      </div>
    </div>
  )
}

/** Mode kelola akun: bingkai di sekeliling layar dan bilah melayang di tengah atas, supaya terasa sedang berada di akun orang lain. */
export function ModeKelola() {
  const a = useMengelola()
  const { diterima } = useAkses()
  const api = useApi()
  const navigate = useNavigate()
  const { data: me } = useAsync(() => api.getCustomer(), [api])
  useEffect(() => { if (!a) sessionStorage.removeItem(KUNCI_MASUK) }, [a])
  if (!a) return null
  const pemilik = a.pemilik ?? me?.name ?? ''
  const panggilan = pemilik.split(/[@ ]/)[0]
  const keluar = () => {
    sessionStorage.removeItem(KUNCI_MASUK)
    setAkses(() => ({ mengelola: null }))
    navigate('/akun/bagikan', { state: { tab: a.pemilik || diterima.includes(a.id) ? 'kelola' : 'undang' } })
  }
  return (
    <>
      <div aria-hidden="true" className="bingkai-kelola pointer-events-none fixed inset-0 z-40" />
      <Pulau>
        {(buka, alih) => (
          <>
            <button type="button" aria-expanded={buka} aria-label={`Detail akun ${pemilik}`} onClick={alih}
              className={cn('flex shrink-0 cursor-pointer items-center border-0', buka ? 'h-9 rounded-pill bg-transparent p-0' : 'h-[2.125rem] gap-2 rounded-b-md bg-brand-500 px-4 text-body font-bold leading-none text-on-brand shadow-overlay hover:bg-brand-600')}>
              {buka
                ? <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-pill bg-brand-500 text-caption-strong font-bold text-on-brand">{inisial(pemilik)}</span>
                : <>
                  <UserRoundCog size={18} aria-hidden="true" className="shrink-0" />
                  <span className="whitespace-nowrap capitalize">Akun {panggilan}</span>
                  <ChevronDown size={16} aria-hidden="true" className="shrink-0" />
                </>}
            </button>
            {/* Lebar kolom dianimasikan dari 0 ke isi, supaya pilnya melebar halus. */}
            <div inert={!buka} className={cn('grid min-w-0 transition-[grid-template-columns,opacity] duration-300 ease-out motion-reduce:transition-none', buka ? 'grid-cols-[1fr] opacity-100' : 'h-0 grid-cols-[0fr] opacity-0')}>
              <div className="flex min-w-0 items-center gap-4 overflow-hidden">
                <p className="min-w-0 whitespace-nowrap pl-2 leading-tight">
                  <span className="block truncate">Mengelola akun <b>{pemilik}</b></span>
                  <span className="block truncate text-caption text-sidebar-muted">Masuk sebagai {a.email || me?.email} ({PERAN[a.peran].label})</span>
                </p>
                <button type="button" onClick={keluar} aria-label="Keluar dari akun ini" className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-pill border-0 bg-brand-500 px-4 font-bold text-on-brand hover:bg-brand-600">
                  <LogOut size={16} aria-hidden="true" />Keluar<span className="max-sm:hidden"> akun</span>
                </button>
              </div>
            </div>
          </>
        )}
      </Pulau>
      <TransisiMasuk key={a.id} id={a.id} nama={pemilik || 'akun'} />
    </>
  )
}

export function HanyaPemilik() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-2 bg-surface px-6 py-12 text-center">
      <Lock size={28} aria-hidden="true" className="text-ink-muted" />
      <h1 className="text-title font-semibold">Bagian ini diurus pemilik akun</h1>
      <p className="max-w-sm text-ink-muted">Kalau kamu perlu membukanya, minta pemilik akun mengubah peranmu.</p>
      <LinkButton to="/" variant="secondary">Ke Beranda</LinkButton>
    </div>
  )
}

export function Beranda() {
  const a = useMengelola()
  return a ? <BerandaBersama akses={a} /> : <Ringkasan />
}

function BerandaBersama({ akses }: { akses: Akses }) {
  const api = useApi()
  const { data } = useAsync(async () => ({ services: await api.listServices(), me: await api.getCustomer(), invoices: await api.listInvoices() }), [api])
  if (!data) return <PageSkeleton />
  const services = data.services.filter((s) => akses.layanan === 'semua' || akses.layanan.includes(s.id))
  const unpaid = data.invoices.filter((i) => i.status === 'belum-dibayar')
  const p = PERAN[akses.peran]
  return (
    <>
      <PageHeader title={`Akun ${akses.pemilik ?? data.me.name}`} description={p.hint} />
      <div className="flex flex-col gap-4">
        {akses.peran === 'admin' && unpaid.length > 0 && (
          <Card aria-label="Tagihan akun ini" className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div><p className="text-caption text-ink-muted">{unpaid.length} tagihan belum dibayar</p><p className="text-heading font-bold tabular-nums">{formatRupiah(unpaid.reduce((t, i) => t + i.amount, 0))}</p></div>
            <LinkButton to="/akun/tagihan" variant="primary">Lihat tagihan</LinkButton>
          </Card>
        )}
        <Card aria-labelledby="bersama-h">
          <CardHeader id="bersama-h" title="Layanan yang bisa kamu urus" />
          {services.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 row-line px-5 py-3.5">
              <div className="min-w-48 flex-1"><b className="font-semibold">{s.name}</b><p className="text-caption text-ink-muted">{s.meta}</p></div>
              <LinkButton to={s.action === 'Kelola' || s.action === 'Lengkapi' ? s.href : s.hostingId ? `/hosting/${s.hostingId}` : s.href} size="sm" variant="secondary" aria-label={`Kelola ${s.name}`}>Kelola</LinkButton>
            </div>
          ))}
        </Card>
        <Card aria-label="Batas peranmu" className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <h2 className="pb-2 font-semibold">Bisa kamu lakukan</h2>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">{p.bisa.map((t) => <li key={t} className="flex items-center gap-2"><Check size={16} aria-hidden="true" className="shrink-0 text-success" />{t}</li>)}</ul>
          </div>
          <div>
            <h2 className="pb-2 font-semibold">Diurus pemilik</h2>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">{p.tidak.map((t) => <li key={t} className="flex items-center gap-2 text-ink-muted"><X size={16} aria-hidden="true" className="shrink-0" />{t}</li>)}</ul>
          </div>
        </Card>
      </div>
    </>
  )
}
