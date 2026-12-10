import { ArrowUpRight, Check, CheckCircle2, Loader2, MessageCircle, Search, X, XCircle } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useApi, useApiContext } from '../api/ApiProvider'
import { TODAY } from '../api/fixtures'
import type { DomainItem, EmailService, TransferItem } from '../api/types'
import { checkTransfer, cleanDomainName, EXTENSIONS, FEATURED, searchDomains, type DomainOffer } from '../lib/domains'
import { formatRupiah, formatTanggal } from '../lib/format'
import { useAsync } from '../api/useAsync'
import { useChat } from '../components/layout/ChatWidget'
import { PageHeader } from '../components/layout/Page'
import { cn } from '../components/ui/cn'
import { Badge } from '../components/ui/Badge'
import { DataList } from '../components/ui/DataList'
import { useToast } from '../components/ui/Toast'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, TextInput } from '../components/ui/Field'
import { PageSkeleton, Skeleton } from '../components/ui/Skeleton'

const SEARCH_DELAY = 700
const EXT_TILES = ['.my.id', '.sch.id', '.web.id', '.com'] as const
const tileClass: Record<(typeof EXT_TILES)[number], string> = {
  '.my.id': 'bg-card-dark text-on-card-dark md:col-span-2 md:row-span-2',
  '.sch.id': 'border border-line bg-info-subtle',
  '.web.id': 'border border-line bg-warning-subtle',
  '.com': 'border border-line bg-surface md:col-span-2',
}

/** Pilihan yang disorot, disusun seperti bento. Mengkliknya menyiapkan pencarian dengan ekstensi itu di urutan teratas. */
function Bento({ onPick }: { onPick: (ext: string) => void }) {
  return (
    <ul aria-label="Pilihan ekstensi" className="m-0 mt-4 grid list-none gap-3 p-0 md:grid-cols-4 md:grid-rows-2">
      {EXT_TILES.map((ext) => {
        const f = FEATURED[ext]
        const price = EXTENSIONS.find((e) => e.ext === ext)?.priceYear ?? 0
        const big = ext === '.my.id'
        return (
          <li key={ext} className={cn('contents')}>
            <button type="button" aria-label={`Cari dengan ${ext}`} onClick={() => onPick(ext)}
              className={cn('group relative flex min-h-36 cursor-pointer flex-col justify-between gap-4 overflow-hidden rounded-xl p-5 text-left transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0', tileClass[ext])}>
              <span className="flex items-center justify-between gap-2"><span className="text-caption-strong font-bold">{f.label}</span><ArrowUpRight size={16} aria-hidden="true" className="opacity-60 transition-opacity group-hover:opacity-100" /></span>
              <span className="block">
                <span className={cn('block font-bold tracking-tight', big ? 'text-display md:text-display' : 'text-heading')}>{ext}</span>
                <span className={cn('mt-1 block max-w-xs text-caption', big ? 'opacity-80' : 'text-ink-secondary')}>{f.text}</span>
                <span className="mt-3 block"><b className="text-title font-bold tabular-nums">{formatRupiah(price)}</b><span className="text-caption opacity-70">/tahun</span></span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Bayangan hasil selama mencari: baris-baris yang berdenyut. */
function Mencari({ name }: { name: string }) {
  return (
    <Card role="status" aria-label="Mencari domain" aria-busy="true" className="mt-4 overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3.5"><Loader2 size={16} aria-hidden="true" className="text-brand-500 motion-safe:animate-spin" /><b className="font-semibold">Mencari {name}…</b></div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 row-line px-5 py-4" style={{ opacity: 1 - i * 0.14 }}>
          <Skeleton className="size-4" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-48 max-w-full" /><Skeleton className="h-3 w-20" /></div><Skeleton className="h-4 w-24" />
        </div>
      ))}
    </Card>
  )
}

export function DaftarDomainPage() {
  const api = useApi()
  const { loading } = useAsync(() => api.getCustomer(), [api])
  const [q, setQ] = useState('')
  const [prefer, setPrefer] = useState<string | undefined>()
  const [phase, setPhase] = useState<'awal' | 'mencari' | 'hasil'>('awal')
  const [searched, setSearched] = useState('')
  const [offers, setOffers] = useState<DomainOffer[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const [error, setError] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  if (loading) return <PageSkeleton />
  const run = (query: string, ext?: string) => {
    if (!cleanDomainName(query)) { setError('Ketik nama domain dulu, misalnya tokokamu.'); input.current?.focus(); return }
    setError(undefined)
    setPhase('mencari')
    setSearched(cleanDomainName(query))
    setPicked([])
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { setOffers(searchDomains(query, ext)); setPhase('hasil') }, SEARCH_DELAY)
  }
  const search = (e: FormEvent) => { e.preventDefault(); run(q, prefer) }
  const pick = (ext: string) => { setPrefer(ext); if (q.trim()) run(q, ext); else input.current?.focus() }
  const chosen = offers.filter((o) => picked.includes(o.name))
  const total = chosen.reduce((t, o) => t + o.priceYear, 0)
  const toggle = (name: string) => setPicked(picked.includes(name) ? picked.filter((n) => n !== name) : [...picked, name])
  return (
    <>
      <section aria-label="Cari domain" className="relative overflow-hidden rounded-xl border border-brand-200 grad-brand px-5 py-10 md:px-12 md:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
          <span className="absolute left-10 top-8 -rotate-6 rounded-pill bg-surface px-4 py-1.5 font-bold text-brand-700 shadow-item motion-safe:animate-pulse">.com</span>
          <span className="absolute bottom-10 left-20 rotate-3 rounded-pill bg-surface px-4 py-1.5 font-bold text-ink shadow-item">.id</span>
          <span className="absolute right-12 top-10 rotate-6 rounded-pill bg-surface px-4 py-1.5 font-bold text-ink shadow-item">.my.id</span>
          <span className="absolute bottom-8 right-24 -rotate-3 rounded-pill bg-brand-500 px-4 py-1.5 font-bold text-on-brand shadow-raised">.co.id</span>
        </div>
        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <h1 className="text-display-mobile font-bold tracking-tight md:text-display">Cari domain</h1>
          <p className="max-w-md text-ink-secondary">Temukan nama yang pas untuk usahamu dan cek ketersediaannya dalam sekejap.</p>
          <form onSubmit={search} noValidate className="w-full">
            <label htmlFor="cari-domain" className="sr-only">Nama domain</label>
            <div className="flex h-14 items-center gap-2 rounded-pill border border-line-strong bg-surface pl-5 pr-2 shadow-raised focus-within:border-brand-500">
              <Search size={18} aria-hidden="true" className="text-ink-muted" />
              <input id="cari-domain" ref={input} value={q} onChange={(e) => { setQ(e.target.value); setError(undefined) }} placeholder="Ketik nama domain, contoh: tokokamu" aria-invalid={!!error} className="h-full min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted" />
              <Button type="submit" variant="primary" className="rounded-pill">Cari</Button>
            </div>
            {error && <p role="alert" className="mt-2 text-caption text-critical">{error}</p>}
          </form>
          {prefer && (
            <p className="flex items-center gap-2 text-caption text-ink-secondary">Hasil dengan <b className="text-ink">{prefer}</b> ditaruh paling atas.
              <button type="button" aria-label={`Lepas pilihan ${prefer}`} onClick={() => { setPrefer(undefined); if (phase !== 'awal') run(q) }} className="grid size-5 cursor-pointer place-items-center rounded-pill border-0 bg-surface text-ink-muted hover:text-ink"><X size={12} aria-hidden="true" /></button>
            </p>
          )}
        </div>
      </section>
      {phase === 'awal' && <Bento onPick={pick} />}
      {phase === 'mencari' && <Mencari name={searched} />}
      {phase === 'hasil' && offers.length > 0 && (
        <Card aria-label="Hasil pencarian domain" className="mt-4 overflow-hidden">
          {offers.map((o, i) => {
            const ext = EXTENSIONS.find((e) => o.name.endsWith(e.ext))?.ext ?? ''
            return (
              <label key={o.name} style={{ animationDelay: `${i * 60}ms` }} className={cn('fade-up flex items-center gap-3 row-line px-5 py-3.5', o.free ? 'cursor-pointer hover:bg-surface-subtle' : 'opacity-70')}>
                <input type="checkbox" aria-label={o.name} disabled={!o.free} checked={picked.includes(o.name)} onChange={() => toggle(o.name)} className="size-4 accent-brand-500" />
                <span className="min-w-0 flex-1"><b className="flex items-center gap-2 font-semibold"><span className="truncate">{o.name}</span>{FEATURED[ext] && <Badge tone={ext === prefer ? 'brand' : 'neutral'}>{FEATURED[ext].label}</Badge>}</b><span className={o.free ? 'text-caption text-success' : 'text-caption text-critical'}>{o.free ? 'Tersedia' : 'Sudah dipakai'}</span></span>
                <span className="tabular-nums">{formatRupiah(o.priceYear)}<span className="text-caption text-ink-muted">/thn</span></span>
              </label>
            )
          })}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-subtle px-5 py-3.5">
            <span><b>{chosen.length} domain dipilih</b>{chosen.length > 0 && <> · <b className="tabular-nums">{formatRupiah(total)}</b></>}</span>
            {chosen.length > 0 && <LinkButton to="/pesan" variant="primary">Lanjut ke pemesanan</LinkButton>}
          </div>
        </Card>
      )}
    </>
  )
}

const STEPS = [
  { title: 'Buka kunci domain', text: 'Di penyedia lama, matikan kunci domain (domain lock).' },
  { title: 'Ambil kode transfer', text: 'Minta kode EPP dan pastikan email kontaknya aktif.' },
  { title: 'Cek di sini', text: 'Isi nama domain dan kode, kami cek apakah bisa dipindah.' },
  { title: 'Setujui dan bayar', text: 'Konfirmasi lewat email, bayar biayanya. Selesai dalam 5 sampai 7 hari.' },
]

const TR_TONE = { menunggu: 'warn', diproses: 'info', selesai: 'ok' } as const
const TR_LABEL = { menunggu: 'Menunggu persetujuan', diproses: 'Diproses', selesai: 'Selesai' } as const

export function TransferDomainPage() {
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const { data: transfers, loading } = useAsync(() => api.listTransfers(), [api], version)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [errors, setErrors] = useState<{ name?: string; code?: string }>({})
  const [result, setResult] = useState<{ name: string; r: ReturnType<typeof checkTransfer> } | null>(null)
  const [sent, setSent] = useState(false)
  if (loading || !transfers) return <PageSkeleton />
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = { name: name.trim() ? undefined : 'Isi nama domain dulu.', code: code.trim() ? undefined : 'Isi kode transfer dulu.' }
    setErrors(next)
    setSent(false)
    setResult(!next.name && !next.code ? { name: name.trim().toLowerCase(), r: checkTransfer(name.trim()) } : null)
  }
  return (
    <>
      <section aria-label="Transfer domain" className="mx-auto flex max-w-xl flex-col items-center gap-3 pt-4 text-center md:pt-8">
        <h1 className="text-display-mobile font-bold tracking-tight md:text-display">Transfer domain</h1>
        <p className="max-w-md text-ink-secondary">Pindahkan domain dari penyedia lain ke Jagoan Hosting. Kamu butuh kode transfer (EPP) dari penyedia lama.</p>
        <form onSubmit={submit} noValidate className="mt-2 flex w-full flex-col gap-3 text-left">
          <Field id="tr-name" label="Nama domain" error={errors.name}><TextInput id="tr-name" value={name} invalid={!!errors.name} onChange={(e) => setName(e.target.value)} placeholder="contoh: tokoku.com" className="h-12" /></Field>
          <Field id="tr-code" label="Kode transfer (EPP)" error={errors.code}><TextInput id="tr-code" value={code} invalid={!!errors.code} onChange={(e) => setCode(e.target.value)} className="h-12" /></Field>
          <Button type="submit" variant={result ? 'secondary' : 'primary'} size="lg" full>Cek transfer</Button>
        </form>
      </section>
      <ol aria-label="Langkah transfer domain" className="mx-auto mt-8 grid max-w-3xl list-none gap-3 p-0 sm:grid-cols-2 md:grid-cols-4">
        {STEPS.map((st, i) => (
          <li key={st.title} className="flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-4">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-pill bg-brand-50 text-caption-strong font-bold text-brand-700">{i + 1}</span>
            <b className="font-semibold">{st.title}</b>
            <span className="text-caption text-ink-muted">{st.text}</span>
          </li>
        ))}
      </ol>
      {result && (
        <Card aria-label="Hasil cek transfer" className="mx-auto mt-6 max-w-2xl p-5">
          <h2 className="flex items-center gap-2 text-title font-semibold">{result.r.eligible ? <CheckCircle2 size={18} className="text-success" aria-hidden="true" /> : <XCircle size={18} className="text-critical" aria-hidden="true" />}{result.r.eligible ? 'Domain bisa ditransfer' : 'Domain belum bisa ditransfer'}</h2>
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {result.r.checks.map((c) => (
              <li key={c.label} className="flex items-start gap-2">
                {c.ok ? <Check size={16} className="mt-0.5 text-success" aria-hidden="true" /> : <X size={16} className="mt-0.5 text-critical" aria-hidden="true" />}
                <span><span className="block">{c.label}</span>{!c.ok && c.fix && <span className="text-caption text-ink-muted">{c.fix}</span>}</span>
              </li>
            ))}
          </ul>
          {result.r.eligible && (
            <>
              <p className="mt-4 text-ink-secondary">Biaya transfer <b className="text-ink tabular-nums">{formatRupiah(result.r.fee)}</b>, sudah termasuk perpanjangan 1 tahun.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {!sent
                  ? <Button variant="primary" onClick={async () => { await api.createTransfer(result.name); setSent(true); toast.show('Permintaan transfer dikirim') }}>Ajukan transfer</Button>
                  : <LinkButton to="/pesan" variant="secondary">Lanjut ke pemesanan</LinkButton>}
              </div>
            </>
          )}
        </Card>
      )}
      {transfers.length > 0 && (
        <>
          <h2 className="mb-3 mt-6 text-title font-semibold">Permintaan transfer</h2>
          <DataList<TransferItem> rows={transfers} label="Permintaan transfer"
            columns={[
              { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.name}</span> },
              { header: 'Status', cell: (r) => <Badge tone={TR_TONE[r.status]} dot>{TR_LABEL[r.status]}</Badge> },
              { header: 'Dikirim', cell: (r) => <span className="tabular-nums">{formatTanggal(r.createdAt)}</span> },
            ]} />
        </>
      )}
    </>
  )
}

export function EarlyRenewalPage({ product }: { product: 'domain' | 'email' }) {
  return (
    <>
      <PageHeader title="Early renewal" description={`Perpanjang ${product} sebelum masa aktifnya mendekati habis.`} />
      <EarlyRenewalBody product={product} />
    </>
  )
}

/** Isi Early renewal tanpa judul, dipakai sebagai tab di Domain. */
export function EarlyRenewalBody({ product }: { product: 'domain' | 'email' }) {
  const api = useApi()
  const chat = useChat()
  const { data, loading } = useAsync(async () => ({ domains: await api.listDomains(), services: await api.listEmailServices() }), [api])
  if (loading || !data) return <PageSkeleton />
  const { domains, services } = data
  const eligible = domains.filter((d) => d.type === 'dibeli' && d.expires)
  return (
    <>
      {product === 'domain' ? (
        eligible.length === 0 ? <p className="rounded-xl border border-line bg-surface px-6 py-8 text-center text-ink-muted">Belum ada domain yang bisa diperpanjang lebih awal.</p> : (
          <>
            <p className="mb-3 max-w-prose text-ink-secondary">Perpanjangan lebih awal diproses lewat tim support supaya masa aktif barunya dihitung dengan benar.</p>
            <DataList<DomainItem> rows={eligible} label="Domain yang bisa diperpanjang lebih awal" actionsWidth="14rem"
              columns={[
                { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.name}</span> },
                { header: 'Berlaku sampai', cell: (r) => <span className="tabular-nums">{formatTanggal(r.expires ?? '')}</span> },
                { header: 'Sisa', cell: (r) => <span className="tabular-nums">Sisa {Math.round((Date.parse(r.expires ?? TODAY) - Date.parse(TODAY)) / 86400000)} hari</span> },
              ]}
              actions={(r) => <Button size="sm" variant="secondary" aria-label={`Ajukan lewat support ${r.name}`} onClick={() => chat.openWith(`Halo, saya ingin early renewal ${r.name}.`)}><MessageCircle size={14} aria-hidden="true" />Ajukan lewat support</Button>} />
          </>
        )
      ) : (
        services.length === 0 ? <p className="rounded-xl border border-line bg-surface px-6 py-8 text-center text-ink-muted">Belum ada layanan email yang bisa diperpanjang lebih awal.</p> : (
          <>
            <p className="mb-3 max-w-prose text-ink-secondary">Perpanjangan lebih awal diproses lewat tim support supaya masa aktif barunya dihitung dengan benar.</p>
            <DataList<EmailService> rows={services} label="Layanan email yang bisa diperpanjang lebih awal" actionsWidth="14rem"
              columns={[
                { header: 'Domain', width: 'minmax(0,2fr)', primary: true, cell: (r) => <span className="block truncate">{r.domain}</span> },
                { header: 'Berlaku sampai', cell: (r) => <span className="tabular-nums">{formatTanggal(r.expires)}</span> },
                { header: 'Sisa', cell: (r) => <span className="tabular-nums">Sisa {Math.round((Date.parse(r.expires) - Date.parse(TODAY)) / 86400000)} hari</span> },
              ]}
              actions={(r) => <Button size="sm" variant="secondary" aria-label={`Ajukan lewat support ${r.domain}`} onClick={() => chat.openWith(`Halo, saya ingin early renewal email ${r.domain}.`)}><MessageCircle size={14} aria-hidden="true" />Ajukan lewat support</Button>} />
          </>
        )
      )}
    </>
  )
}
