// Membuat kartu preview komponen Jagoan UI (design-system/project/components/<Nama>/preview.html)
// langsung dari komponen React yang dipakai app, supaya tampilan di design system selalu sama dengan produk.
// Jalankan: npm run ds:previews
import '../src/styles/index.css'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { ArrowRight, Copy, Globe, Info, MoreHorizontal, Pencil, Plus, RefreshCw, Search, ShoppingCart, Trash2, TriangleAlert, X, CheckCircle2, Hourglass } from 'lucide-react'
import { Badge, type Tone } from '../src/components/ui/Badge'
import { Banner } from '../src/components/ui/Banner'
import { Button, LinkButton } from '../src/components/ui/Button'
import { Card, CardHeader, DarkCard } from '../src/components/ui/Card'
import { DataList } from '../src/components/ui/DataList'
import { Dialog } from '../src/components/ui/Dialog'
import { Field, Select, TextArea, TextInput } from '../src/components/ui/Field'
import { IconButton } from '../src/components/ui/IconButton'
import { InfoTip } from '../src/components/ui/InfoTip'
import { Pagination } from '../src/components/ui/Pagination'
import { ProgressBar } from '../src/components/ui/ProgressBar'
import { RadioOption } from '../src/components/ui/RadioOption'
import { Skeleton } from '../src/components/ui/Skeleton'
import { Switch } from '../src/components/ui/Switch'
import { SegmentedTabs, UnderlineTabs } from '../src/components/ui/Tabs'

const noop = () => {}
const Label = ({ children }: { children: ReactNode }) => <p className="mb-2 text-caption-strong font-semibold text-ink-muted">{children}</p>
const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>
const Stack = ({ children }: { children: ReactNode }) => <div className="flex flex-col gap-5">{children}</div>

/** Kelas panel menu dan item menu yang sama dengan FloatingPanel dan menu titik tiga di app. */
const PANEL = 'rounded-md border border-line bg-surface p-1.5 text-ink shadow-overlay'
const MENU_ITEM = 'flex w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-ink transition-colors hover:bg-brand-500/10 motion-reduce:transition-none'

type Preview = { name: string; group: string; height: number; body: ReactNode }

const previews: Preview[] = [
  {
    name: 'Button', group: 'Actions', height: 250,
    body: (
      <Stack>
        <div><Label>Varian (md)</Label><Row>
          <Button variant="primary" className="btn-shine">Bayar Sekarang</Button>
          <Button variant="secondary">Kelola</Button>
          <Button variant="ghost">Batal</Button>
          <Button variant="danger"><Trash2 size={16} aria-hidden="true" />Hapus Situs</Button>
        </Row></div>
        <div><Label>Ukuran: sm 32 (teks 12px), md 40, lg 48</Label><Row>
          <Button variant="primary" size="sm">Buat Website<Plus size={14} aria-hidden="true" /></Button>
          <Button variant="primary">Buat Website<Plus size={16} aria-hidden="true" /></Button>
          <Button variant="primary" size="lg">Buat Website<Plus size={18} aria-hidden="true" /></Button>
        </Row></div>
        <div><Label>Dengan ikon, aksen oranye, nonaktif</Label><Row>
          <LinkButton to="/" variant="secondary" className="!text-brand-600"><ShoppingCart size={16} aria-hidden="true" />Beli Hosting Baru</LinkButton>
          <Button variant="secondary" size="sm">Lihat Semua<ArrowRight size={14} aria-hidden="true" /></Button>
          <Button variant="primary" disabled>Menyimpan…</Button>
        </Row></div>
      </Stack>
    ),
  },
  {
    name: 'IconButton', group: 'Actions', height: 170,
    body: (
      <Stack>
        <div><Label>Ghost, secondary, primary · md 36 dan sm 32 · wajib label (jadi tooltip)</Label><Row>
          <IconButton label="Tutup" icon={X} />
          <IconButton label="Salin" icon={Copy} variant="secondary" />
          <IconButton label="Muat ulang" icon={RefreshCw} variant="secondary" size="sm" />
          <IconButton label="Ubah" icon={Pencil} size="sm" />
          <IconButton label="Kirim" icon={ArrowRight} variant="primary" />
          <button type="button" aria-label="Menu" className="flex size-8 cursor-pointer items-center justify-center rounded-xs border border-line-2 bg-surface px-0 text-ink shadow-item hover:bg-surface-subtle"><MoreHorizontal size={16} aria-hidden="true" /></button>
        </Row></div>
      </Stack>
    ),
  },
  {
    name: 'Badge', group: 'Feedback', height: 150,
    body: (
      <Stack>
        <div><Label>Status layanan: selalu dengan kata, titik opsional</Label><Row>
          {([['ok', 'Aktif'], ['warn', 'Jatuh tempo'], ['crit', 'Akan terminated'], ['info', 'Sedang deploy'], ['brand', 'Baru'], ['neutral', 'Berhenti']] as [Tone, string][]).map(([t, l]) => <Badge key={t} tone={t} dot>{l}</Badge>)}
        </Row></div>
        <div><Label>Tanpa titik</Label><Row>
          <Badge tone="brand">Paling banyak dipilih</Badge><Badge tone="neutral">13 website</Badge>
        </Row></div>
      </Stack>
    ),
  },
  {
    name: 'Banner', group: 'Feedback', height: 330,
    body: (
      <div className="flex flex-col gap-3">
        <Banner tone="brand" icon={<TriangleAlert size={20} aria-hidden="true" className="shrink-0" />} title="Penyimpanan hampir penuh" actions={<Button size="sm">Upgrade Paket</Button>}>Sisa 0,5 GB. Upgrade paket atau hapus file yang tidak terpakai supaya upload tidak gagal.</Banner>
        <Banner tone="warn" icon={<TriangleAlert size={20} aria-hidden="true" className="shrink-0" />} title="2 tagihan sudah lewat jatuh tempo" actions={<Button variant="primary" size="sm">Bayar Sekarang</Button>}>Bayar sekarang supaya layananmu tidak dihentikan sementara.</Banner>
        <Banner tone="info" icon={<Info size={20} aria-hidden="true" className="shrink-0" />} title="Perubahan DNS sedang diproses">Biasanya aktif dalam 5–30 menit.</Banner>
        <Banner tone="ok" icon={<CheckCircle2 size={20} aria-hidden="true" className="shrink-0" />} title="Pembayaran diterima" />
        <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm border border-critical-border py-2.5 pl-3 pr-2.5 grad-crit">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-pill bg-critical text-on-critical ring-4 ring-critical/15"><Hourglass size={14} /></span>
          <p className="min-w-48 flex-1">Hosting ini berhenti dalam 2 hari, perpanjang agar website dan datanya tidak hilang.</p>
          <Button variant="danger" size="sm">Perpanjang</Button>
        </div>
      </div>
    ),
  },
  {
    name: 'Card', group: 'Layout', height: 330,
    body: (
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card>
          <CardHeader title="Server" description="Alamat server untuk menghubungkan domain." />
          <div className="border-t border-line">
            {[['Nama server', 'JH-JKT-07'], ['Alamat IP', '103.150.197.24'], ['Nameserver', 'ns1.jagoanhosting.com']].map(([l, v]) => (
              <div key={l} className="row-line flex min-h-12 items-center gap-3 px-5 py-2">
                <span className="flex flex-1 items-center gap-1.5 text-ink-muted">{l}{l === 'Alamat IP' && <InfoTip term="Alamat IP">Alamat server hostingmu di internet.</InfoTip>}</span>
                <b className="text-right font-bold tabular-nums">{v}</b>
              </div>
            ))}
          </div>
        </Card>
        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <p className="text-title font-semibold">Kartu dasar</p>
            <p className="mt-1 text-ink-muted">Latar surface, border line, sudut radius-xl, tanpa bayangan saat diam.</p>
          </Card>
          <Card className="cursor-pointer p-5 transition-all duration-150 hover:-translate-y-px hover:border-brand-500 hover:shadow-raised">
            <p className="text-title font-semibold">Kartu bisa diklik</p>
            <p className="mt-1 text-ink-muted">Hover: border oranye dan sedikit terangkat.</p>
          </Card>
          <DarkCard className="p-5">
            <p className="text-title font-semibold">Kartu aksen gelap</p>
            <p className="mt-1 opacity-80">Satu per halaman, untuk promo.</p>
            <div className="mt-3"><Button onDark size="sm">Coba Sekarang</Button></div>
          </DarkCard>
        </div>
      </div>
    ),
  },
  {
    name: 'Input', group: 'Forms', height: 310,
    body: (
      <div className="grid gap-4 md:grid-cols-2">
        <Field id="p-nama" label="Nama website" hint="Dipakai sebagai nama folder dan alamat sementara."><TextInput id="p-nama" defaultValue="Toko Batik Sekar" /></Field>
        <Field id="p-domain" label="Domain" error="Nama domain ini sudah dipakai. Coba ekstensi .co.id atau .id."><TextInput id="p-domain" invalid defaultValue="tokobatik.com" /></Field>
        <Field id="p-lokasi" label="Lokasi server"><Select id="p-lokasi" defaultValue="jkt"><option value="jkt">Jakarta, Indonesia</option><option value="sg">Singapura</option></Select></Field>
        <Field id="p-cat" label="Catatan" optional><TextArea id="p-cat" placeholder="Tulis catatan untuk tim support" /></Field>
        <div className="md:col-span-2"><Label>Pencarian di toolbar: pill, border tipis</Label>
          <div className="relative max-w-md">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <TextInput type="search" aria-label="Cari website" placeholder="Cari nama atau domain website" className="!rounded-pill !border-line-2 !pl-10 hover:!border-line-strong" />
          </div>
        </div>
      </div>
    ),
  },
  {
    name: 'Selection', group: 'Forms', height: 300,
    body: (
      <Stack>
        <div><Label>Switch</Label><Row>
          <Switch checked onChange={noop} label="Perpanjang otomatis" /><span>Perpanjang otomatis</span>
          <Switch checked={false} onChange={noop} label="Notifikasi email" /><span className="text-ink-muted">Notifikasi email</span>
        </Row></div>
        <div><Label>Radio option (pilih satu)</Label>
          <div role="radiogroup" aria-label="Metode bayar" className="grid max-w-lg gap-2">
            <RadioOption checked onSelect={noop} title="Virtual Account BCA" hint="Dicek otomatis dalam 5 menit" right={<Badge tone="brand">Populer</Badge>} />
            <RadioOption checked={false} onSelect={noop} title="QRIS" hint="Bayar lewat aplikasi bank atau e-wallet" />
          </div>
        </div>
      </Stack>
    ),
  },
  {
    name: 'Tabs', group: 'Navigation', height: 200,
    body: (
      <Stack>
        <div><Label>Underline tabs (pindah isi halaman)</Label>
          <UnderlineTabs label="Tab" value="ringkasan" onChange={noop} tabs={[{ id: 'ringkasan', label: 'Ringkasan' }, { id: 'dns', label: 'DNS', count: 12 }, { id: 'ns', label: 'Nameserver' }, { id: 'atur', label: 'Pengaturan' }]} />
        </div>
        <div><Label>Segmented tabs (filter daftar)</Label>
          <SegmentedTabs label="Filter" value="semua" onChange={noop} tabs={[{ id: 'semua', label: 'Semua', count: 8 }, { id: 'web', label: 'Website & Hosting', count: 4 }, { id: 'domain', label: 'Domain', count: 3 }, { id: 'email', label: 'Email', count: 1 }]} />
        </div>
      </Stack>
    ),
  },
  {
    name: 'Dropdown', group: 'Navigation', height: 290,
    body: (
      <div className="flex flex-wrap items-start gap-6">
        <button type="button" aria-label="Menu" aria-expanded="true" className="flex size-8 cursor-pointer items-center justify-center rounded-xs border border-line-2 bg-surface px-0 text-ink shadow-item hover:bg-surface-subtle"><MoreHorizontal size={16} aria-hidden="true" /></button>
        <div role="menu" aria-label="Menu website" className={`${PANEL} min-w-52`}>
          <button type="button" role="menuitem" className={MENU_ITEM}><Pencil size={16} aria-hidden="true" className="text-ink-muted" />Ubah nama</button>
          <button type="button" role="menuitem" className={MENU_ITEM}><Globe size={16} aria-hidden="true" className="text-ink-muted" />Ubah domain</button>
          <button type="button" role="menuitem" className={MENU_ITEM}><RefreshCw size={16} aria-hidden="true" className="text-ink-muted" />Transfer website</button>
          <button type="button" role="menuitem" className={`${MENU_ITEM} text-critical`}><Trash2 size={16} aria-hidden="true" />Hapus situs</button>
        </div>
        <p className="max-w-56 text-caption text-ink-muted">Panel dirender di ujung dokumen (portal) sehingga selalu di depan; membalik ke atas atau kiri bila tidak muat.</p>
      </div>
    ),
  },
  {
    name: 'DataList', group: 'Layout', height: 230,
    body: (
      <DataList label="Website" rows={[{ id: '1', n: 'Toko Batik Sekar', d: 'tokobatiksekar.com', s: 'aktif' }, { id: '2', n: 'Twibbon Kemerdekaan', d: 'twibbon.tokobatiksekar.com', s: 'berhenti' }, { id: '3', n: 'Landing Promo', d: 'b6c20d5d.panel-01.xcube.id', s: 'deploy' }]}
        columns={[
          { header: 'Nama Website', primary: true, cell: (r) => r.n },
          { header: 'Domain', cell: (r) => <span className="text-ink-secondary">{r.d}</span> },
          { header: 'Status', width: '9rem', cell: (r) => <Badge tone={r.s === 'aktif' ? 'ok' : r.s === 'deploy' ? 'info' : 'neutral'} dot>{r.s === 'aktif' ? 'Aktif' : r.s === 'deploy' ? 'Sedang deploy' : 'Berhenti'}</Badge> },
        ]}
        actionsWidth="8rem"
        actions={() => <><Button size="sm">Kelola</Button><IconButton label="Menu" icon={MoreHorizontal} size="sm" variant="secondary" /></>} />
    ),
  },
  {
    name: 'Pagination', group: 'Navigation', height: 110,
    body: <Pagination id="p" total={42} page={2} pageSize={10} onPage={noop} onPageSize={noop} />,
  },
  {
    name: 'Progress', group: 'Feedback', height: 200,
    body: (
      <div className="flex max-w-md flex-col gap-4">
        {([['brand', 30, 'Inode', '182.400 dari 600.000'], ['ok', 15, 'CPU', '0,3 dari 2 Core'], ['warn', 78, 'RAM', '1,6 dari 2 GB'], ['crit', 92, 'Storage', '4,6 dari 5 GB']] as const).map(([tone, v, l, t]) => (
          <div key={l} className="flex items-center gap-3"><span className="w-16 text-ink-muted">{l}</span><span className="flex-1"><ProgressBar tone={tone} value={v} label={l} /></span><b className="w-36 text-right font-bold tabular-nums">{t}</b></div>
        ))}
      </div>
    ),
  },
  {
    name: 'Tooltip', group: 'Feedback', height: 150,
    body: (
      <div className="flex flex-wrap items-end gap-10 pt-16">
        <span className="flex items-center gap-1.5 text-ink-muted">Entry Process (EP)<InfoTip term="Entry Process">Jumlah koneksi ke skrip websitemu yang terbuka bersamaan.</InfoTip></span>
        <span className="relative inline-flex">
          <span className="grid size-8 place-items-center rounded-xs border border-line-2 bg-surface text-ink-muted shadow-item"><Info size={16} aria-hidden="true" /></span>
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-ink px-2.5 py-1.5 text-caption font-medium text-surface shadow-overlay">Buka WP Admin</span>
        </span>
        <p className="max-w-60 text-caption text-ink-muted">Latar ink, teks surface, muncul saat hover atau fokus. Ikon (i) untuk istilah teknis.</p>
      </div>
    ),
  },
  {
    name: 'Toast', group: 'Feedback', height: 140,
    body: (
      <div className="flex flex-col items-start gap-2">
        <div role="status" className="flex max-w-md items-center gap-2.5 rounded-md bg-ink px-4 py-3 font-semibold text-surface shadow-overlay"><CheckCircle2 aria-hidden="true" size={18} className="shrink-0 text-online" />Nama hosting diubah menjadi Toko Utama</div>
        <div role="status" className="flex max-w-md items-center gap-2.5 rounded-md bg-ink px-4 py-3 font-semibold text-surface shadow-overlay"><Info aria-hidden="true" size={18} className="shrink-0" />Transfer website: pilihan hosting tujuan menyusul</div>
      </div>
    ),
  },
  {
    name: 'Skeleton', group: 'Feedback', height: 190,
    body: (
      <div className="flex flex-col gap-3">
        {[0, 1].map((i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3">
            <Skeleton className="h-12 w-20 shrink-0" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-48 max-w-full" /><Skeleton className="h-3 w-32 max-w-full" /></div><Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    ),
  },
  {
    name: 'Dialog', group: 'Overlay', height: 380,
    body: (
      <Dialog open title="Ubah nama hosting" description="Nama ini hanya tampil di panel kamu." onClose={noop}
        footer={<><Button variant="ghost">Batal</Button><Button variant="primary">Simpan</Button></>}>
        <div className="pb-1"><Field id="d-nama" label="Nama hosting"><TextInput id="d-nama" defaultValue="Hosting Toko Batik" /></Field></div>
      </Dialog>
    ),
  },
]

const html = (p: Preview, markup: string) => `<!-- @dsCard group="${p.group}" height=${p.height} -->
<!doctype html>
<html lang="id" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.name} · Jagoan UI</title>
<link rel="stylesheet" href="../bundle.css">
</head>
<body class="bg-canvas p-6 text-ink">
${markup}
</body>
</html>
`

const [outDir] = process.argv.slice(2)
if (!outDir) throw new Error('Pakai: node dist-ds/ds-previews.js <folder components>')
const here = dirname(fileURLToPath(import.meta.url))
const css = readdirSync(join(here, 'assets')).find((f) => f.endsWith('.css'))
if (!css) throw new Error('CSS hasil build tidak ditemukan')
mkdirSync(outDir, { recursive: true })
// bundle.css: nama yang otomatis dimuat halaman Jagoan UI di claude.ai sebelum tiap preview.
copyFileSync(join(here, 'assets', css), join(outDir, 'bundle.css'))
rmSync(join(outDir, 'jagoan-ui.css'), { force: true })

// Panduan per komponen (components/<Nama>/README.md) diambil dari bagian "## Komponen" di README utama,
// satu sub-bagian "### <Nama> …" per komponen, supaya keduanya tidak pernah berbeda.
const readmePath = join(outDir, '..', 'README.md')
const guides = new Map<string, string>()
if (existsSync(readmePath)) {
  const section = readFileSync(readmePath, 'utf8').split(/^## Komponen\s*$/m)[1]?.split(/^## /m)[0] ?? ''
  for (const part of section.split(/^### /m).slice(1)) {
    const [heading, ...rest] = part.split('\n')
    guides.set(heading.trim().split(/\s+/)[0], `# ${heading.trim()}\n\n${rest.join('\n').trim()}\n`)
  }
}
for (const p of previews) {
  const markup = renderToStaticMarkup(<MemoryRouter>{p.body}</MemoryRouter>)
  mkdirSync(join(outDir, p.name), { recursive: true })
  writeFileSync(join(outDir, p.name, 'preview.html'), html(p, markup))
  const guide = guides.get(p.name)
  if (guide) writeFileSync(join(outDir, p.name, 'README.md'), guide)
  else console.warn(`Tidak ada panduan "### ${p.name}" di README.md`)
}
console.log(`${previews.length} preview komponen ditulis ke ${outDir}`)
