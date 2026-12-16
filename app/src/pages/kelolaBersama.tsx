import { Check, Lock, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Button, LinkButton } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { PageSkeleton } from '../components/ui/Skeleton'
import { PERAN, setAkses, useAkses, useMengelola, type Akses } from '../lib/akses'
import { formatRupiah } from '../lib/format'
import { Ringkasan } from './Ringkasan'

/** Strip di atas setiap halaman selama mengelola akun orang lain. */
export function StripKelola() {
  const a = useMengelola()
  const { diterima } = useAkses()
  const api = useApi()
  const navigate = useNavigate()
  const { data: me } = useAsync(() => api.getCustomer(), [api])
  if (!a) return null
  return (
    <div role="region" aria-label="Akun yang dikelola" className="flex flex-wrap items-center justify-between gap-2 border-b border-info-border bg-info-subtle px-4 py-2 md:h-12 md:flex-nowrap md:py-0 md:px-6">
      <p>Mengelola akun <b>{a.pemilik ?? me?.name}</b> · masuk sebagai {a.email || me?.email} ({PERAN[a.peran].label})</p>
      <Button size="sm" variant="secondary" onClick={() => { setAkses(() => ({ mengelola: null })); navigate('/akun/bagikan', { state: { tab: a.pemilik || diterima.includes(a.id) ? 'kelola' : 'undang' } }) }}>Keluar dari akun ini</Button>
    </div>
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
