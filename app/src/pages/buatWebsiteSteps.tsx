import { ArrowRight, Check, Flame, Plus, Search, ShoppingCart, Trash2, type LucideIcon } from 'lucide-react'
import { siDrupal, siJoomla, siMoodle, siNextcloud, siPrestashop, siWordpress } from 'simple-icons'
import { useState, type ReactNode } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Field, Select, TextInput } from '../components/ui/Field'
import { IconButton } from '../components/ui/IconButton'
import { cn } from '../components/ui/cn'
import { passwordStrength } from '../lib/password'
import { CATALOG, CATEGORIES, DOCKER_SAMPLES, type WizardState } from '../lib/siteWizard'

export type StepProps = { s: WizardState; patch: (p: Partial<WizardState>) => void; errors: Record<string, string> }
const STRENGTH_TONE = { lemah: 'text-critical', sedang: 'text-warning', kuat: 'text-success' } as const

/** Pilihan satu dari beberapa berbentuk baris lebar; dipilih dengan klik, lalu Lanjut di bawah. */
export function PickRow({ checked, onSelect, title, hint, lead, right, disabled }: { checked: boolean; onSelect: () => void; title: string; hint?: ReactNode; lead?: ReactNode; right?: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" role="radio" aria-checked={checked} aria-disabled={disabled || undefined} onClick={disabled ? undefined : onSelect}
      className={cn('group flex w-full items-center gap-3.5 rounded-lg border p-3.5 text-left text-ink transition-all duration-150 motion-reduce:transition-none',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        checked ? 'border-brand-500 bg-brand-500/5 shadow-item' : 'border-line-2 bg-surface hover:border-brand-500/60 hover:bg-surface-subtle')}>
      {lead}
      <span className="min-w-0 flex-1"><b className="block font-semibold">{title}</b>{hint && <span className="block text-caption text-ink-muted">{hint}</span>}</span>
      {right}
      <span aria-hidden="true" className={cn('inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xs border px-3 font-bold transition-colors', checked ? 'border-transparent bg-brand-500 text-on-brand' : 'border-line-2 bg-surface text-ink shadow-item group-hover:border-line-strong')}>{checked && <Check size={14} strokeWidth={3} />}{checked ? 'Dipilih' : 'Pilih'}</span>
    </button>
  )
}

function Chip({ pressed, onClick, children }: { pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}
      className={cn('h-8 cursor-pointer rounded-pill border px-3.5 font-medium transition-colors motion-reduce:transition-none', pressed ? 'border-brand-500 bg-brand-500/10 text-brand-700' : 'border-line-2 bg-surface text-ink-secondary hover:border-line-strong hover:text-ink')}>
      {children}
    </button>
  )
}

const Err = ({ children }: { children?: string }) => (children ? <p role="alert" className="text-caption-strong font-semibold text-critical">{children}</p> : null)

/** Logo aplikasi dari simple-icons; OpenCart dan Flarum tidak tersedia di sana, jadi memakai lambang sederhana. */
const LOGOS: Record<string, { hex: string; path?: string; icon?: LucideIcon }> = {
  WordPress: { hex: siWordpress.hex, path: siWordpress.path }, Joomla: { hex: siJoomla.hex, path: siJoomla.path }, Drupal: { hex: siDrupal.hex, path: siDrupal.path },
  PrestaShop: { hex: siPrestashop.hex, path: siPrestashop.path }, Moodle: { hex: siMoodle.hex, path: siMoodle.path }, Nextcloud: { hex: siNextcloud.hex, path: siNextcloud.path },
  OpenCart: { hex: '23A1D1', icon: ShoppingCart }, Flarum: { hex: 'E7552C', icon: Flame },
}
export function AppLogo({ name, size = 52 }: { name: string; size?: number }) {
  const l = LOGOS[name]
  const color = `#${l?.hex ?? '6B6560'}`
  return (
    <span aria-hidden="true" style={{ width: size, height: size, backgroundColor: `${color}1F`, color }} className="grid shrink-0 place-items-center rounded-lg">
      {l?.path ? <svg viewBox="0 0 24 24" width={size * 0.55} height={size * 0.55} fill="currentColor"><path d={l.path} /></svg> : l?.icon ? <l.icon size={size * 0.5} /> : name.slice(0, 2).toUpperCase()}
    </span>
  )
}

export function AppStep({ s, onPick }: StepProps & { onPick: (name: string) => void }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Semua')
  const t = q.trim().toLowerCase()
  const items = CATALOG.filter((i) => (cat === 'Semua' || i.cat === cat) && (!t || i.name.toLowerCase().includes(t) || i.desc.toLowerCase().includes(t)))
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-2.5 shadow-item">
        <div className="relative min-w-52 flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <TextInput type="search" aria-label="Cari aplikasi" placeholder="Cari WordPress, Moodle, dan lainnya" value={q} onChange={(e) => setQ(e.target.value)} className="!rounded-pill !pl-10" />
        </div>
        <div role="group" aria-label="Kategori" className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <Chip key={c} pressed={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
      </div>
      {items.length === 0 ? <p className="rounded-xl border border-dashed border-line-strong px-4 py-10 text-center text-ink-muted">Tidak ada aplikasi yang cocok</p> : (
        <ul aria-label="Aplikasi" className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((i) => (
            <li key={i.name}>
              <article className="group flex h-full flex-col gap-3 rounded-xl border border-line bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-[0_8px_24px_#1f1d1b14] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <div className="flex items-start justify-between gap-2"><AppLogo name={i.name} /><div className="flex flex-col items-end gap-1"><Badge>{i.cat}</Badge>{s.app === i.name && <Badge tone="ok">Dipilih</Badge>}</div></div>
                <div className="min-w-0 flex-1"><b className="block text-title font-semibold">{i.name}</b><p className="mt-1 text-ink-muted">{i.desc}</p></div>
                <Button variant="secondary" full aria-label={`Pasang ${i.name}`} onClick={() => onPick(i.name)} className="transition-colors group-hover:border-brand-500 group-hover:bg-brand-500/20 group-hover:text-ink hover:!border-brand-500 hover:!bg-brand-500/25">Pasang<ArrowRight size={16} aria-hidden="true" /></Button>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ConfigStep({ s, patch, errors }: StepProps) {
  const strength = passwordStrength(s.adminPw)
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field id="wz-title" label="Judul website" error={errors.title} className="md:col-span-2"><TextInput id="wz-title" invalid={!!errors.title} value={s.title} onChange={(e) => patch({ title: e.target.value })} /></Field>
      <Field id="wz-user" label="Nama pengguna admin" error={errors.adminUser}><TextInput id="wz-user" invalid={!!errors.adminUser} autoComplete="off" value={s.adminUser} onChange={(e) => patch({ adminUser: e.target.value })} /></Field>
      <Field id="wz-email" label="Email admin" error={errors.adminEmail}><TextInput id="wz-email" type="email" invalid={!!errors.adminEmail} value={s.adminEmail} onChange={(e) => patch({ adminEmail: e.target.value })} /></Field>
      <div className="flex flex-col gap-1.5">
        <Field id="wz-pw" label="Kata sandi admin" error={errors.adminPw}><TextInput id="wz-pw" type="password" autoComplete="new-password" invalid={!!errors.adminPw} value={s.adminPw} onChange={(e) => patch({ adminPw: e.target.value })} /></Field>
        {s.adminPw && <span className={cn('text-caption-strong font-semibold', STRENGTH_TONE[strength])}>Kekuatan: {strength}</span>}
      </div>
      <Field id="wz-lang" label="Bahasa"><Select id="wz-lang" value={s.lang} onChange={(e) => patch({ lang: e.target.value as WizardState['lang'] })}><option value="id">Bahasa Indonesia</option><option value="en">English</option></Select></Field>
    </div>
  )
}

export function ImageStep({ s, patch, errors }: StepProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="font-semibold">Contoh cepat</span>
        <div role="group" aria-label="Contoh cepat" className="flex flex-wrap gap-2">
          {DOCKER_SAMPLES.map((x) => <Chip key={x.label} pressed={s.image === x.image} onClick={() => patch({ image: x.image, tag: 'latest', port: x.port })}>{x.label}</Chip>)}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_10rem]">
        <Field id="wz-image" label="Image Docker" error={errors.image} hint="Contoh: nginx atau louislam/uptime-kuma"><TextInput id="wz-image" invalid={!!errors.image} value={s.image} onChange={(e) => patch({ image: e.target.value })} /></Field>
        <Field id="wz-tag" label="Tag" error={errors.tag}><TextInput id="wz-tag" invalid={!!errors.tag} value={s.tag} onChange={(e) => patch({ tag: e.target.value })} /></Field>
      </div>
    </div>
  )
}

export function RunStep({ s, patch, errors }: StepProps) {
  const setRow = (id: number, p: Partial<WizardState['env'][number]>) => patch({ env: s.env.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field id="wz-port" label="Port" error={errors.port} hint="Port yang dipakai aplikasi di dalam container."><TextInput id="wz-port" inputMode="numeric" invalid={!!errors.port} value={s.port} onChange={(e) => patch({ port: e.target.value })} /></Field>
        <Field id="wz-mem" label="Memori"><Select id="wz-mem" value={s.memory} onChange={(e) => patch({ memory: e.target.value })}>{[['256', '256 MB'], ['512', '512 MB'], ['1024', '1 GB'], ['2048', '2 GB']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3"><span className="font-semibold">Variabel lingkungan</span>
          <Button variant="secondary" size="sm" onClick={() => patch({ env: [...s.env, { id: Math.max(0, ...s.env.map((r) => r.id)) + 1, key: '', value: '' }] })}><Plus size={14} aria-hidden="true" />Tambah variabel</Button></div>
        {s.env.length === 0 && <p className="text-ink-muted">Belum ada variabel. Tambahkan bila aplikasimu membutuhkannya.</p>}
        {s.env.map((r, i) => (
          <div key={r.id} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <TextInput aria-label={`Nama variabel ${i + 1}`} placeholder="NAMA_VARIABEL" invalid={!!errors[`env-${r.id}`]} className="font-mono" value={r.key} onChange={(e) => setRow(r.id, { key: e.target.value })} />
              <TextInput aria-label={`Nilai variabel ${i + 1}`} placeholder="nilai" value={r.value} onChange={(e) => setRow(r.id, { value: e.target.value })} />
              <IconButton label={`Hapus variabel ${i + 1}`} icon={Trash2} onClick={() => patch({ env: s.env.filter((x) => x.id !== r.id) })} />
            </div>
            <Err>{errors[`env-${r.id}`]}</Err>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SourceStep({ s, patch, errors }: StepProps) {
  return (
    <div className="flex flex-col gap-5">
      <div role="radiogroup" aria-label="Sumber kode" className="flex flex-col gap-2">
        <PickRow checked={s.sourceKind === 'zip'} onSelect={() => patch({ sourceKind: 'zip' })} title="Unggah file ZIP" hint="Kirim satu berkas .zip berisi kode website." />
        <PickRow checked={s.sourceKind === 'git'} onSelect={() => patch({ sourceKind: 'git' })} title="Ambil dari Git" hint="Tarik dari repository GitHub, GitLab, atau Bitbucket." />
        <PickRow checked={s.sourceKind === 'ftp'} onSelect={() => patch({ sourceKind: 'ftp' })} title="Folder kosong (FTP)" hint="Siapkan folder dulu, lalu unggah sendiri lewat FTP." />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field id="wz-sname" label="Nama website" error={errors.siteName} hint="Dipakai sebagai nama folder dan alamat sementara."><TextInput id="wz-sname" invalid={!!errors.siteName} value={s.siteName} onChange={(e) => patch({ siteName: e.target.value })} /></Field>
        {s.sourceKind === 'zip' && (
          <Field id="wz-zip" label="File ZIP" error={errors.zip} hint={s.zipName ? `Terpilih: ${s.zipName}` : 'Hanya berkas .zip.'}>
            <input id="wz-zip" type="file" accept=".zip,application/zip" onChange={(e) => patch({ zipName: e.target.files?.[0]?.name ?? '' })}
              className="block h-10 w-full cursor-pointer rounded-sm border border-line-strong bg-surface text-ink file:mr-3 file:h-full file:cursor-pointer file:border-0 file:bg-hover file:px-3.5 file:font-semibold file:text-ink" />
          </Field>
        )}
      </div>
      {s.sourceKind === 'git' && (
        <div className="grid gap-4 md:grid-cols-[1fr_12rem]">
          <Field id="wz-git" label="Alamat repository" error={errors.gitUrl} hint="Contoh: https://github.com/toko/website.git"><TextInput id="wz-git" invalid={!!errors.gitUrl} value={s.gitUrl} onChange={(e) => patch({ gitUrl: e.target.value })} /></Field>
          <Field id="wz-branch" label="Branch" error={errors.gitBranch}><TextInput id="wz-branch" invalid={!!errors.gitBranch} value={s.gitBranch} onChange={(e) => patch({ gitBranch: e.target.value })} /></Field>
        </div>
      )}
      {s.sourceKind === 'ftp' && <p className="rounded-lg bg-info-subtle px-4 py-3 text-info">Folder dibuat kosong. Setelah terpasang, unggah berkasmu lewat FTP atau File manager.</p>}
    </div>
  )
}

export function RuntimeStep({ s, patch, errors }: StepProps) {
  return (
    <div className="flex flex-col gap-5">
      <div role="radiogroup" aria-label="Runtime" className="flex flex-col gap-2">
        <PickRow checked={s.runtime === 'php'} onSelect={() => patch({ runtime: 'php', rootDir: 'public_html' })} title="PHP" hint="Website dinamis dengan Laravel, CodeIgniter, atau PHP biasa." />
        <PickRow checked={s.runtime === 'node'} onSelect={() => patch({ runtime: 'node', rootDir: '/' })} title="Node.js" hint="Aplikasi server berbasis JavaScript dengan perintah mulai sendiri." />
        <PickRow checked={s.runtime === 'static'} onSelect={() => patch({ runtime: 'static', rootDir: 'public_html' })} title="Situs statis" hint="HTML, CSS, dan JavaScript tanpa proses server." />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {s.runtime === 'php' && <Field id="wz-php" label="Versi PHP"><Select id="wz-php" value={s.phpVersion} onChange={(e) => patch({ phpVersion: e.target.value })}>{['8.3', '8.2', '8.1', '7.4'].map((v) => <option key={v}>{v}</option>)}</Select></Field>}
        {s.runtime === 'node' && <Field id="wz-node" label="Versi Node.js"><Select id="wz-node" value={s.nodeVersion} onChange={(e) => patch({ nodeVersion: e.target.value })}>{['22', '20', '18'].map((v) => <option key={v}>{v}</option>)}</Select></Field>}
        <Field id="wz-root" label="Folder akar" error={errors.rootDir} hint="Folder yang dibuka saat pengunjung datang."><TextInput id="wz-root" invalid={!!errors.rootDir} className="font-mono" value={s.rootDir} onChange={(e) => patch({ rootDir: e.target.value })} /></Field>
        {s.runtime === 'node' && <Field id="wz-start" label="Perintah mulai" error={errors.startCmd}><TextInput id="wz-start" invalid={!!errors.startCmd} className="font-mono" value={s.startCmd} onChange={(e) => patch({ startCmd: e.target.value })} /></Field>}
      </div>
    </div>
  )
}
