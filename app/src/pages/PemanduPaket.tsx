import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Globe, RefreshCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import { JenisArt, type JenisArtKind } from '../components/art/NeedArt'
import { ProductScene } from '../components/art/ProductScene'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { Field, Select, TextInput } from '../components/ui/Field'
import { useAsync } from '../api/useAsync'
import { passwordStrength } from '../lib/password'
import { ThemedLogo } from '../components/ui/Logo'
import { EXTENSIONS } from '../lib/domains'
import { formatRupiah } from '../lib/format'
import { GAME_PLANS } from '../lib/game'
import { HOSTING_PLANS } from '../lib/hostingPlans'
import { NEEDS, questionsFor, recommend, type Need, type Question } from '../lib/rekomendasi'
import { VPS_PRODUCTS } from '../lib/vps'
import { card } from './PaketPicker'
import { slug } from '../lib/siteWizard'
import { EMAIL_PLANS } from './emailPages'

const catalog = { hosting: HOSTING_PLANS, vps: { kvm: VPS_PRODUCTS[0].plans, managed: VPS_PRODUCTS[1].plans, windows: VPS_PRODUCTS[2].plans }, email: EMAIL_PLANS, game: GAME_PLANS }

/**
 * Halaman Bantu pilihkan (seperti onboarding): dibuka dari pilihan kebutuhan di Beranda, lalu pertanyaan lanjutan dan
 * ringkasan pilihan dijawab langkah demi langkah. Untuk website, alamatnya memakai domain sementara dulu. Tombol terakhir
 * membuat tagihan; setelah dibayar, hosting dan websitenya langsung dibuat.
 */
export function PemanduPage() {
  const { kebutuhan } = useParams()
  const need = NEEDS.find((n) => n.id === kebutuhan)?.id
  if (!need) return <Navigate to="/" replace />
  return <Wizard key={need} need={need} />
}

const genPassword = () => Array.from({ length: 14 }, () => 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 56)]).join('')
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Config = { name: string; user: string; email: string; pw: string; lang: 'id' | 'en' }

function Wizard({ need }: { need: Need }) {
  const api = useApi()
  const navigate = useNavigate()
  const { data: customer } = useAsync(() => api.getCustomer(), [api])
  const [picked, setPicked] = useState<Record<string, string>>({})
  /** Isian konfigurasi yang sudah diubah pelanggan; yang belum diubah memakai isian otomatis. */
  const [edited, setEdited] = useState<Partial<Config>>({})
  const [pw0] = useState(genPassword)
  const [showPw, setShowPw] = useState(false)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [step, setStep] = useState(1) // 0 = kebutuhan (sudah dipilih di Beranda), 1..n = pertanyaan, lalu konfigurasi (bila ada), terakhir ringkasan
  const [busy, setBusy] = useState(false)
  const [domain, setDomain] = useState('')
  const [domErr, setDomErr] = useState('')

  const qs = questionsFor(need, picked)
  /** Jawaban yang berlaku: pilihan pelanggan, atau yang kami sarankan bila belum memilih. */
  const answers: Record<string, string> = Object.fromEntries(qs.flatMap((x) => { const v = picked[x.id] ?? x.defaultId; return v ? [[x.id, v]] : [] }))
  const base = recommend(need, answers, catalog)
  const hasConfig = !!base.config
  const cfgStep = hasConfig ? qs.length + 1 : -1
  const review = step > qs.length + (hasConfig ? 1 : 0)
  const q = step >= 1 && step <= qs.length ? qs[step - 1] : null
  const isConfig = step === cfgStep
  const rec = review ? base : null
  const cfg: Config = { name: base.config?.name ?? '', user: 'admin', email: customer?.email ?? '', pw: pw0, lang: 'id', ...edited }
  const patch = (p: Partial<Config>) => { setEdited((x) => ({ ...x, ...p })); setErrs({}) }
  const labelOf = (x: Question) => x.answers.find((a) => a.id === answers[x.id])?.label

  const canNext = q ? !!answers[q.id] : true
  const validate = () => {
    const e: Record<string, string> = {}
    if (!cfg.name.trim() || !slug(cfg.name)) e.name = base.config?.kind === 'server' ? 'Isi nama servernya dulu.' : 'Isi nama websitenya dulu.'
    if (base.config?.kind === 'website') {
      if (!cfg.user.trim()) e.user = 'Isi nama pengguna admin.'
      if (!EMAIL_OK.test(cfg.email.trim())) e.email = 'Tulis email yang benar, misalnya nama@email.com.'
      if (cfg.pw.length < 8) e.pw = 'Kata sandi minimal 8 karakter.'
    }
    setErrs(e)
    return Object.keys(e).length === 0
  }
  const next = () => { if (isConfig && !validate()) return; setStep((k) => k + 1) }
  /** Dari pertanyaan pertama, kembali ke pilihan kebutuhan di Beranda. */
  const toStep = (k: number) => (k === 0 ? navigate('/') : setStep(k))
  const back = () => toStep(step - 1)

  const cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '')
  const newDomainPrice = EXTENSIONS.find((e) => cleanDomain.endsWith(e.ext))?.priceYear ?? EXTENSIONS[0].priceYear
  const order = async () => {
    if (!rec) return
    let o = rec.order
    if (rec.askDomain) {
      if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(cleanDomain)) return setDomErr('Tulis nama domain seperti usahamu.com')
      if (o.kind === 'email') o = { ...o, domain: cleanDomain, domainPrice: o.newDomain ? newDomainPrice : 0 }
    }
    if (o.kind === 'hosting' && o.site) o = { ...o, domain: tempDomain!, site: { ...o.site, name: cfg.name.trim(), admin: { user: cfg.user.trim(), email: cfg.email.trim() } } }
    if (o.kind === 'server') o = { ...o, name: slug(cfg.name) || o.name }
    setBusy(true)
    const inv = await api.placeOrder(o)
    navigate(`/akun/tagihan?bayar=${inv.id}`)
  }

  const websiteMode = base.config?.kind === 'website'
  const tempDomain = rec?.order.kind === 'hosting' && rec.order.site ? `${slug(cfg.name) || 'websiteku'}.jagoanweb.id` : null
  const rows: { label: string; value: string; to: number }[] = [
    { label: 'Kebutuhan', value: NEEDS.find((n) => n.id === need)!.label, to: 0 },
    ...qs.map((x, k) => ({ label: x.short, value: labelOf(x) ?? '-', to: k + 1 })),
    ...(hasConfig ? [{ label: websiteMode ? 'Nama website' : 'Nama server', value: cfg.name.trim(), to: cfgStep }] : []),
    ...(websiteMode ? [{ label: 'Admin', value: `${cfg.user} · ${cfg.email}`, to: cfgStep }] : []),
  ]

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="flex h-16 items-center gap-4 px-4 md:px-8">
        <Link to="/" aria-label="Ke Beranda"><ThemedLogo className="h-7 w-auto" /></Link>
        <div className="flex-1" />
        <Button variant="secondary" onClick={() => navigate('/')}><ArrowLeft size={16} aria-hidden="true" /><span className="max-sm:hidden">Kembali ke Beranda</span><span className="sm:hidden">Beranda</span></Button>
      </header>
      <main id="konten" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-16 pt-4 md:px-8">
        <div className="text-center">
          <Badge tone="brand" className="mb-2"><Sparkles size={12} aria-hidden="true" />Bantu pilihkan</Badge>
          <h1 className="text-display-mobile font-bold tracking-tight md:text-display">Kita cari paket yang pas buatmu</h1>
          <p className="mt-1 text-ink-muted">Jawab sebentar aja, sisanya kami yang urus.</p>
        </div>
        <Card aria-label="Bantu pilihkan paket" className="p-5 md:p-8">
        <div className="flex flex-col gap-6">

        <div className="min-w-0">
          {q && (
            <div key={`${need}-${q.id}`} className="fade-up flex flex-col gap-4">
              <h3 className="text-heading font-bold tracking-tight">{q.question}</h3>
              <div role="radiogroup" aria-label={q.question} className={cn('grid gap-3 sm:grid-cols-2', q.answers.some((a) => a.art) ? 'lg:grid-cols-3' : q.answers.length === 3 && 'xl:grid-cols-3')}>
                {q.answers.map((a, k) => {
                  const on = answers[q.id] === a.id
                  return a.art ? (
                    <button key={a.id} type="button" role="radio" aria-checked={on} aria-label={a.label} onClick={() => setPicked((x) => ({ ...x, [q.id]: a.id }))} className={cn(card(on), 'flex-col')}>
                      <span aria-hidden="true" className="block h-24 w-full overflow-hidden bg-surface-subtle p-1.5 transition-transform duration-200 group-hover/tile:scale-[1.03] motion-reduce:transition-none"><JenisArt kind={a.art as JenisArtKind} /></span>
                      <span className="flex flex-col gap-0.5 p-3.5">
                        <span className="flex items-center justify-between gap-2 font-semibold">{a.label}{on && <Check size={16} strokeWidth={3} aria-hidden="true" className="text-brand-700" />}</span>
                        {a.hint && <span className="text-caption text-ink-muted">{a.hint}</span>}
                      </span>
                    </button>
                  ) : (
                    <button key={a.id} type="button" role="radio" aria-checked={on} onClick={() => setPicked((x) => ({ ...x, [q.id]: a.id }))} className={cn(card(on), 'min-h-28 flex-col justify-between gap-4 p-4')}>
                      <span className="flex items-start justify-between gap-2">
                        <span aria-hidden="true" className={cn('grid size-7 place-items-center rounded-pill text-caption-strong font-bold transition-colors', on ? 'bg-brand-500 text-on-brand' : 'bg-brand-50 text-brand-700 group-hover/tile:bg-brand-100')}>{on ? <Check size={13} strokeWidth={3} /> : String.fromCharCode(65 + k)}</span>
                        {a.badge && <Badge tone="brand">{a.badge}</Badge>}
                      </span>
                      <span>
                        <span className="block font-semibold">{a.label}</span>
                        {a.hint && <span className="mt-0.5 block text-caption text-ink-muted">{a.hint}</span>}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {isConfig && base.config && (
            <div key="config" className="fade-up flex flex-col gap-4">
              <div>
                <h3 className="text-heading font-bold tracking-tight">{websiteMode ? 'Atur websitemu' : 'Kasih nama servermu'}</h3>
                <p className="text-ink-secondary">Semuanya sudah kami isi. Ubah kalau mau, atau langsung lanjut.</p>
              </div>
              {websiteMode && base.app && (
                <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4">
                  <Sparkles size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-brand-700" />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2"><b className="font-semibold">Kami sarankan {base.app}</b><Badge tone="brand">Disarankan</Badge></p>
                    <p className="mt-0.5 text-ink-secondary">{base.appReason}</p>
                  </div>
                </div>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                <Field id="pk-name" label={websiteMode ? 'Nama website' : 'Nama server'} error={errs.name} className="md:col-span-2"
                  hint={websiteMode ? `Tampil sebagai judul website dan jadi alamat sementaranya: ${slug(cfg.name) || 'websiteku'}.jagoanweb.id` : 'Nama panggilan servermu, bebas.'}>
                  <TextInput id="pk-name" invalid={!!errs.name} value={cfg.name} onChange={(e) => patch({ name: e.target.value })} />
                </Field>
                {websiteMode && (
                  <>
                    <Field id="pk-user" label="Nama pengguna admin" error={errs.user}><TextInput id="pk-user" invalid={!!errs.user} autoComplete="off" value={cfg.user} onChange={(e) => patch({ user: e.target.value })} /></Field>
                    <Field id="pk-email" label="Email admin" error={errs.email}><TextInput id="pk-email" type="email" invalid={!!errs.email} value={cfg.email} onChange={(e) => patch({ email: e.target.value })} /></Field>
                    <div className="flex flex-col gap-1.5">
                      <Field id="pk-pw" label="Kata sandi admin" error={errs.pw} hint={`Kekuatan: ${passwordStrength(cfg.pw)}. Catat dulu ya, dipakai buat login ke admin websitemu.`}>
                        <TextInput id="pk-pw" type={showPw ? 'text' : 'password'} autoComplete="new-password" invalid={!!errs.pw} value={cfg.pw} onChange={(e) => patch({ pw: e.target.value })} />
                      </Field>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => setShowPw(!showPw)}>{showPw ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{showPw ? 'Sembunyikan' : 'Lihat'}</Button>
                        <Button size="sm" variant="ghost" onClick={() => patch({ pw: genPassword() })}><RefreshCw size={14} aria-hidden="true" />Buat acak</Button>
                      </div>
                    </div>
                    <Field id="pk-lang" label="Bahasa website"><Select id="pk-lang" value={cfg.lang} onChange={(e) => patch({ lang: e.target.value as Config['lang'] })}><option value="id">Bahasa Indonesia</option><option value="en">English</option></Select></Field>
                  </>
                )}
              </div>
            </div>
          )}

          {rec && (
            <div key="ringkasan" aria-live="polite" className="fade-up flex flex-col gap-4">
              <div>
                <h3 className="text-heading font-bold tracking-tight">Cek lagi sebelum bayar</h3>
                <p className="text-ink-secondary">Semuanya sudah siap. Kalau ada yang kurang pas, tinggal klik Ubah.</p>
              </div>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
                <div className="flex flex-col gap-4 rounded-xl border border-line-2 p-5">
                  <dl className="flex flex-col divide-y divide-line-2">
                    {rows.map((r) => (
                      <div key={r.label} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                        <dt className="text-ink-secondary">{r.label}</dt>
                        <dd className="flex items-center gap-3"><b className="text-right font-semibold">{r.value}</b>
                          <Button variant="ghost" size="sm" onClick={() => toStep(r.to)} aria-label={`Ubah ${r.label}`}>Ubah</Button>
                        </dd>
                      </div>
                    ))}
                    {rec.app && (
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-ink-secondary">Dibuat dengan</dt>
                        <dd className="text-right"><b className="font-semibold">{rec.app}</b><span className="block text-caption text-ink-muted">Kami pilihkan yang paling pas, langsung terpasang</span></dd>
                      </div>
                    )}
                    {tempDomain && (
                      <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
                        <dt className="flex items-center gap-1.5 text-ink-secondary"><Globe size={14} aria-hidden="true" />Alamat website</dt>
                        <dd className="text-right"><b className="font-semibold">{tempDomain}</b><span className="block text-caption text-ink-muted">Alamat sementara, nanti bisa diganti domainmu sendiri</span></dd>
                      </div>
                    )}
                  </dl>
                  {rec.askDomain && (
                    <div className="max-w-sm">
                      <Field id="pk-domain" label={rec.askDomain === 'baru' ? 'Nama domain yang mau didaftarkan' : 'Nama domain milikmu'} error={domErr}
                        hint={rec.askDomain === 'baru' ? `Ikut didaftarkan, ${formatRupiah(newDomainPrice)}/tahun` : 'Email aktif setelah domain diarahkan ke Jagoan Hosting'}>
                        <TextInput id="pk-domain" value={domain} invalid={!!domErr} placeholder="usahamu.com" onChange={(e) => { setDomain(e.target.value); setDomErr('') }} />
                      </Field>
                    </div>
                  )}
                </div>
                <div className="relative flex flex-col gap-4 overflow-hidden rounded-xl border border-brand-200 bg-brand-50 p-5">
                  <div aria-hidden="true" className="mx-auto hidden w-28 lg:block"><ProductScene kind={rec.scene} /></div>
                  <div>
                    <p className="text-caption text-ink-muted">Paket buatmu</p>
                    <p className="font-bold">{rec.title}</p>
                    <p className="mt-1"><b className="text-heading font-bold tabular-nums">{formatRupiah(rec.plan.price)}</b><span className="text-ink-muted">/bln</span></p>
                  </div>
                  <p className="text-caption text-ink-secondary">{rec.reason}</p>
                  <ul className="flex flex-col gap-1.5 text-caption">
                    {rec.perks.map((p) => <li key={p} className="flex items-start gap-2"><Check size={14} strokeWidth={3} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />{p}</li>)}
                  </ul>
                </div>
              </div>
              {tempDomain && <p className="text-caption text-ink-muted">Begitu dibayar, hosting dan websitemu langsung kami siapkan.</p>}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line-2 pt-4">
          <Button variant="ghost" onClick={back}><ArrowLeft size={14} aria-hidden="true" />Kembali</Button>
          {review
            ? <Button variant="primary" size="lg" disabled={busy} onClick={order}>{busy ? 'Menyiapkan tagihan…' : 'Lanjut Bayar'}<ArrowRight size={18} aria-hidden="true" /></Button>
            : <Button variant="primary" disabled={!canNext} onClick={next}>Lanjut<ArrowRight size={16} aria-hidden="true" /></Button>}
        </div>
        </div>
        </Card>
      </main>
    </div>
  )
}
