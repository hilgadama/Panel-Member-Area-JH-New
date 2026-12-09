import { ArrowLeft } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { DomainItem, HostingSummary } from '../api/types'
import { useAsync } from '../api/useAsync'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select } from '../components/ui/Field'
import { ThemedLogo } from '../components/ui/Logo'
import { Skeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { cn } from '../components/ui/cn'
import { appPayload, finalDomain, initialState, CATALOG, isJenis, JENIS_TITLE, runtimeLabel, stepsFor, tempDomain, validateStep, type Jenis, type StepDef, type StepId, type WizardState } from '../lib/siteWizard'
import { AppStep, ConfigStep, ImageStep, PickRow, RunStep, RuntimeStep, SourceStep, type StepProps } from './buatWebsiteSteps'

const hostingName = (h?: HostingSummary) => (h ? (h.serviceName ?? 'Web Hosting') : '')

function WizardSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" className="min-h-dvh bg-canvas">
      <div className="flex h-16 items-center px-4 md:px-8"><Skeleton className="h-7 w-32" /></div>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-[17rem_1fr] md:px-8"><Skeleton className="h-64 rounded-xl max-md:hidden" /><Skeleton className="h-96 rounded-xl" /></div>
    </div>
  )
}

/** Halaman pemasangan website bertahap; langkahnya berbeda untuk tiap jenis. */
export function BuatWebsitePage() {
  const { jenis = '' } = useParams()
  const [sp] = useSearchParams()
  const api = useApi()
  const { version } = useApiContext()
  const { data } = useAsync(async () => ({ hostings: await api.listHostings(), domains: await api.listDomains() }), [api], version)
  if (!isJenis(jenis)) return <Navigate to="/hosting" replace />
  if (!data) return <WizardSkeleton />
  return <Wizard key={jenis} jenis={jenis} hostings={data.hostings} domains={data.domains} hostingParam={sp.get('hosting')} appParam={sp.get('app')} sumberParam={sp.get('sumber')} />
}

function DomainStep({ jenis, s, patch, errors, domains }: StepProps & { jenis: Jenis; domains: DomainItem[] }) {
  const owned = domains.filter((d) => d.status === 'aktif')
  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Alamat website" className="flex flex-col gap-2">
        <PickRow checked={s.domainMode === 'sementara'} onSelect={() => patch({ domainMode: 'sementara' })} title="Subdomain sementara" hint={<>Langsung bisa dibuka di <code className="font-mono text-mono-sm text-ink-secondary">{tempDomain(jenis, s)}</code></>} />
        <PickRow checked={s.domainMode === 'milik'} onSelect={() => patch({ domainMode: 'milik' })} disabled={owned.length === 0} title="Domain milikmu" hint={owned.length ? 'Pakai salah satu domain aktif di akunmu.' : 'Belum ada domain aktif di akunmu.'} />
        <PickRow checked={s.domainMode === 'nanti'} onSelect={() => patch({ domainMode: 'nanti' })} title="Atur nanti" hint="Website memakai alamat sementara dulu; domain bisa dipasang kapan saja." />
      </div>
      {s.domainMode === 'milik' && (
        <Field id="wz-domain" label="Pilih domain" error={errors.domain}>
          <Select id="wz-domain" value={s.domainName} onChange={(e) => patch({ domainName: e.target.value })}>
            <option value="">Pilih domain…</option>
            {owned.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
          </Select>
        </Field>
      )}
    </div>
  )
}

function ReviewStep({ jenis, s, steps, hosting, goTo }: { jenis: Jenis; s: WizardState; steps: StepDef[]; hosting?: HostingSummary; goTo: (i: number) => void }) {
  const rows = (id: StepId): [string, ReactNode][] => {
    switch (id) {
      case 'hosting': return [['Hosting', hostingName(hosting)]]
      case 'app': return [['Aplikasi', s.app]]
      case 'config': return [['Judul website', s.title.trim()], ['Admin', `${s.adminUser} · ${s.adminEmail}`], ['Kata sandi', '••••••••'], ['Bahasa', s.lang === 'id' ? 'Indonesia' : 'English']]
      case 'image': return [['Image', `${s.image.trim()}:${s.tag.trim()}`]]
      case 'run': return [['Port', s.port], ['Memori', `${s.memory} MB`], ['Variabel', s.env.length ? <ul className="m-0 list-none p-0">{s.env.map((r) => <li key={r.id} className="font-mono text-mono-sm">{r.key}={r.value}</li>)}</ul> : 'Tidak ada']]
      case 'source': return [['Nama website', s.siteName.trim()], ['Sumber', s.sourceKind === 'zip' ? s.zipName : s.sourceKind === 'git' ? `${s.gitUrl.trim()} (${s.gitBranch})` : 'Folder kosong, unggah lewat FTP']]
      case 'runtime': return [['Runtime', runtimeLabel(s)], ['Folder akar', s.rootDir], ...(s.runtime === 'node' ? [['Perintah mulai', s.startCmd] as [string, ReactNode]] : [])]
      case 'domain': return [['Alamat', finalDomain(jenis, s)], ['Pilihan', s.domainMode === 'milik' ? 'Domain milikmu' : s.domainMode === 'nanti' ? 'Diatur nanti' : 'Subdomain sementara']]
      default: return []
    }
  }
  const hostIdx = steps.findIndex((x) => x.id === 'hosting')
  const sections: { label: string; id: StepId; at: number }[] = [
    ...(hostIdx < 0 ? [{ label: 'Hosting', id: 'hosting' as StepId, at: -1 }] : []),
    ...steps.map((st, at) => ({ label: st.label, id: st.id, at })).filter((x) => x.id !== 'review'),
  ]
  return (
    <div className="flex flex-col gap-3">
      <p className="text-ink-muted">Jenis: <b className="text-ink">{JENIS_TITLE[jenis]}</b></p>
      {sections.map((sec) => (
        <section key={sec.id} aria-label={sec.label} className="rounded-lg border border-line bg-surface-subtle p-4">
          <div className="mb-2 flex items-center justify-between gap-3"><h3 className="text-overline font-bold uppercase text-ink-muted">{sec.label}</h3>
            {sec.at >= 0 && <Button variant="ghost" size="sm" aria-label={`Ubah ${sec.label}`} onClick={() => goTo(sec.at)}>Ubah</Button>}</div>
          <dl className="m-0 grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1.5">
            {rows(sec.id).map(([k, v]) => <div key={k} className="contents"><dt className="text-ink-muted">{k}</dt><dd className="m-0 min-w-0 break-words font-medium">{v}</dd></div>)}
          </dl>
        </section>
      ))}
    </div>
  )
}

function Wizard({ jenis, hostings, domains, hostingParam, appParam, sumberParam }: { jenis: Jenis; hostings: HostingSummary[]; domains: DomainItem[]; hostingParam: string | null; appParam: string | null; sumberParam: string | null }) {
  const api = useApi()
  const toast = useToast()
  const navigate = useNavigate()
  const active = hostings.filter((h) => h.status === 'aktif')
  const preset = active.find((h) => h.id === hostingParam)
  /** Pilihan yang dibawa dari Bantu pilih: aplikasi atau sumber kode sudah terisi, jadi langkah memilihnya dilewati. */
  const carried = jenis === 'cms' ? CATALOG.some((c) => c.name === appParam) : false
  const steps = stepsFor(jenis, !preset).filter((x) => !(carried && x.id === 'app'))
  const [start] = useState<WizardState>(() => ({ ...initialState(preset?.id ?? active[0]?.id ?? ''), ...(carried && appParam ? { app: appParam } : {}), ...(jenis === 'source-code' && (sumberParam === 'git' || sumberParam === 'zip') ? { sourceKind: sumberParam } : {}) }))
  const [s, setS] = useState(start)
  const [idx, setIdx] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [leave, setLeave] = useState(false)
  const [busy, setBusy] = useState(false)
  const step = steps[idx]
  const hosting = hostings.find((h) => h.id === s.hostingId)
  const dirty = JSON.stringify(s) !== JSON.stringify(start)
  const patch = (p: Partial<WizardState>) => { setS({ ...s, ...p }); setErrors({}) }
  const exit = () => navigate('/hosting')
  const back = () => (dirty ? setLeave(true) : exit())
  const go = (i: number) => { setIdx(i); setErrors({}) }
  const advance = () => {
    const e = validateStep(step.id, s)
    if (Object.keys(e).length) { setErrors(e); return }
    go(idx + 1)
  }
  const pickApp = (name: string) => { setS({ ...s, app: name }); go(idx + 1) }
  const install = async () => {
    setBusy(true)
    const made = await api.createApp(s.hostingId, appPayload(jenis, s))
    toast.show(`Website ${made.name} sedang di-deploy`)
    navigate('/hosting')
  }
  const stepProps: StepProps = { s, patch, errors }
  const last = step.id === 'review'
  const catalog = step.id === 'app'
  const footer = (
    <div className={cn('flex items-center justify-between gap-3', !catalog && 'sticky bottom-0 rounded-b-xl border-t border-line bg-surface/95 px-5 py-3.5 backdrop-blur md:px-7', catalog && 'mt-6')}>
      {idx === 0 ? <Button variant="ghost" onClick={back}>Batal</Button> : <Button variant="ghost" onClick={() => go(idx - 1)}>Kembali</Button>}
      {catalog ? null : last ? <Button variant="primary" disabled={busy || active.length === 0} onClick={install}>Pasang sekarang</Button> : <Button variant="primary" disabled={active.length === 0} onClick={advance}>Lanjut</Button>}
    </div>
  )

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="flex h-16 items-center gap-4 px-4 md:px-8">
        <Link to="/" aria-label="Ke Beranda"><ThemedLogo className="h-7 w-auto" /></Link>
        <span aria-hidden="true" className="h-6 w-px bg-line-2 max-sm:hidden" />
        <div className="min-w-0 max-sm:hidden"><b className="block truncate font-semibold leading-tight">{hostingName(hosting)}</b><span className="text-caption text-ink-muted">Hosting {hosting?.plan}</span></div>
        <div className="flex-1" />
        <Button variant="secondary" aria-label="Kembali ke Website dan Aplikasi" onClick={back}><ArrowLeft size={16} aria-hidden="true" /><span className="max-sm:hidden">Kembali ke Website dan Aplikasi</span></Button>
      </header>
      <main id="konten" className="mx-auto w-full max-w-6xl px-4 pb-16 pt-4 md:px-8">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h1 className="text-body-medium font-semibold text-brand-600">{JENIS_TITLE[jenis]}</h1>
          <h2 className="mt-1 text-display-mobile font-bold tracking-tight md:text-display">{step.title}</h2>
          <p className="mt-1 text-ink-muted">{step.text}</p>
        </div>
        {active.length === 0 ? <p className="text-ink-muted">Kamu belum punya hosting aktif. Beli atau aktifkan hosting dulu untuk membuat website.</p> : catalog ? <>
          <AppStep {...stepProps} onPick={pickApp} />
          {footer}
        </> : (
          <section className="mx-auto max-w-3xl rounded-xl border border-line bg-surface">
            <div className="px-5 py-6 md:px-7">
              {step.id === 'hosting' && (
                <Field id="wz-hosting" label="Hosting"><Select id="wz-hosting" value={s.hostingId} onChange={(e) => patch({ hostingId: e.target.value })}>{active.map((h) => <option key={h.id} value={h.id}>{hostingName(h)}</option>)}</Select></Field>
              )}
              {step.id === 'config' && <ConfigStep {...stepProps} />}
              {step.id === 'image' && <ImageStep {...stepProps} />}
              {step.id === 'run' && <RunStep {...stepProps} />}
              {step.id === 'source' && <SourceStep {...stepProps} />}
              {step.id === 'runtime' && <RuntimeStep {...stepProps} />}
              {step.id === 'domain' && <DomainStep jenis={jenis} domains={domains} {...stepProps} />}
              {last && <ReviewStep jenis={jenis} s={s} steps={steps} hosting={hosting} goTo={go} />}
            </div>
            {footer}
          </section>
        )}
      </main>
      <Dialog open={leave} title="Keluar dari pemasangan?" description="Isian yang sudah kamu buat tidak disimpan." onClose={() => setLeave(false)}
        footer={<><Button variant="ghost" onClick={() => setLeave(false)}>Tetap di sini</Button><Button variant="danger" onClick={exit}>Keluar</Button></>}>
        <p className="pb-1 text-ink-secondary">Kamu akan kembali ke Website dan Aplikasi.</p>
      </Dialog>
    </div>
  )
}
