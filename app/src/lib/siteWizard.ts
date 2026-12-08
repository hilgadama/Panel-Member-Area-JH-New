import type { NewApp } from '../api/types'

export type Jenis = 'cms' | 'docker' | 'source-code'
export const JENIS_LIST: Jenis[] = ['cms', 'docker', 'source-code']
export const isJenis = (v: string): v is Jenis => (JENIS_LIST as string[]).includes(v)
export const JENIS_TITLE: Record<Jenis, string> = { cms: 'Website Siap Pakai', docker: 'Aplikasi & Tools', 'source-code': 'Website Custom' }

export type StepId = 'hosting' | 'app' | 'config' | 'image' | 'run' | 'source' | 'runtime' | 'domain' | 'review'
export type StepDef = { id: StepId; label: string; title: string; text: string }

const S: Record<StepId, StepDef> = {
  hosting: { id: 'hosting', label: 'Hosting', title: 'Pilih hosting', text: 'Website akan dipasang di hosting ini.' },
  app: { id: 'app', label: 'Aplikasi', title: 'Pilih aplikasi', text: 'Aplikasi dipasang otomatis, tanpa unggah berkas.' },
  config: { id: 'config', label: 'Konfigurasi', title: 'Atur situs dan akun admin', text: 'Data ini dipakai untuk masuk ke aplikasi setelah terpasang.' },
  image: { id: 'image', label: 'Image', title: 'Pilih image', text: 'Tulis nama image dari Docker Hub, atau mulai dari contoh.' },
  run: { id: 'run', label: 'Jalankan', title: 'Atur cara berjalan', text: 'Port, variabel lingkungan, dan batas memori container.' },
  source: { id: 'source', label: 'Sumber', title: 'Pilih sumber kode', text: 'Dari mana kode website kamu diambil.' },
  runtime: { id: 'runtime', label: 'Runtime', title: 'Atur runtime', text: 'Bahasa dan folder yang dijalankan di hosting.' },
  domain: { id: 'domain', label: 'Domain', title: 'Pilih alamat website', text: 'Alamat yang dipakai pengunjung untuk membuka website.' },
  review: { id: 'review', label: 'Tinjau', title: 'Periksa sebelum dipasang', text: 'Pastikan semuanya benar. Kamu bisa mengubah tiap bagian.' },
}
const FLOW: Record<Jenis, StepId[]> = {
  cms: ['app', 'config', 'domain', 'review'],
  docker: ['image', 'run', 'domain', 'review'],
  'source-code': ['source', 'runtime', 'domain', 'review'],
}
/** Langkah satu jenis; langkah Hosting hanya ada bila hosting belum ditentukan lewat alamat. */
export const stepsFor = (jenis: Jenis, withHosting: boolean): StepDef[] => [...(withHosting ? [S.hosting] : []), ...FLOW[jenis].map((id) => S[id])]

export type CatalogItem = { name: string; desc: string; tech: string; cat: string }
export const CATEGORIES = ['Semua', 'CMS', 'Toko online', 'Belajar', 'Komunitas', 'Penyimpanan']
export const CATALOG: CatalogItem[] = [
  { name: 'WordPress', desc: 'Blog, toko kecil, dan situs perusahaan dengan ribuan tema.', tech: 'PHP', cat: 'CMS' },
  { name: 'Joomla', desc: 'CMS fleksibel untuk situs dengan banyak halaman dan pengguna.', tech: 'PHP', cat: 'CMS' },
  { name: 'Drupal', desc: 'Platform untuk situs besar dengan struktur konten rumit.', tech: 'PHP', cat: 'CMS' },
  { name: 'PrestaShop', desc: 'Toko online lengkap dengan katalog, keranjang, dan pembayaran.', tech: 'PHP', cat: 'Toko online' },
  { name: 'OpenCart', desc: 'Toko online ringan yang mudah ditambah ekstensi.', tech: 'PHP', cat: 'Toko online' },
  { name: 'Moodle', desc: 'Ruang kelas online untuk kursus, tugas, dan nilai.', tech: 'PHP', cat: 'Belajar' },
  { name: 'Flarum', desc: 'Forum komunitas yang modern dan cepat.', tech: 'PHP', cat: 'Komunitas' },
  { name: 'Nextcloud', desc: 'Penyimpanan berkas dan kolaborasi milik sendiri.', tech: 'PHP', cat: 'Penyimpanan' },
]
export const DOCKER_SAMPLES = [
  { label: 'Nginx', image: 'nginx', port: '80' }, { label: 'Node', image: 'node', port: '3000' }, { label: 'n8n', image: 'n8nio/n8n', port: '5678' },
  { label: 'Redis', image: 'redis', port: '6379' }, { label: 'Uptime Kuma', image: 'louislam/uptime-kuma', port: '3001' },
]

export type EnvRow = { id: number; key: string; value: string }
export type WizardState = {
  hostingId: string
  app: string; title: string; adminUser: string; adminEmail: string; adminPw: string; lang: 'id' | 'en'
  image: string; tag: string; port: string; env: EnvRow[]; memory: string
  siteName: string; sourceKind: 'zip' | 'git' | 'ftp'; zipName: string; gitUrl: string; gitBranch: string
  runtime: 'php' | 'node' | 'static'; phpVersion: string; nodeVersion: string; rootDir: string; startCmd: string
  domainMode: 'sementara' | 'milik' | 'nanti'; domainName: string
}
export const initialState = (hostingId: string): WizardState => ({
  hostingId, app: '', title: '', adminUser: 'admin', adminEmail: '', adminPw: '', lang: 'id',
  image: '', tag: 'latest', port: '80', env: [], memory: '512',
  siteName: '', sourceKind: 'zip', zipName: '', gitUrl: '', gitBranch: 'main',
  runtime: 'php', phpVersion: '8.3', nodeVersion: '22', rootDir: 'public_html', startCmd: 'npm start',
  domainMode: 'sementara', domainName: '',
})

export const slug = (v: string) => v.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const imageBase = (image: string) => image.split(':')[0].split('/').filter(Boolean).pop() ?? image

export function siteName(jenis: Jenis, s: WizardState): string {
  return jenis === 'cms' ? s.title.trim() : jenis === 'docker' ? slug(imageBase(s.image)) : slug(s.siteName)
}
export const tempDomain = (jenis: Jenis, s: WizardState) => `${slug(siteName(jenis, s)) || 'website'}.panel-01.xcube.id`
export const finalDomain = (jenis: Jenis, s: WizardState) => (s.domainMode === 'milik' ? s.domainName : tempDomain(jenis, s))

export function runtimeLabel(s: WizardState): string {
  return s.runtime === 'php' ? `PHP ${s.phpVersion}` : s.runtime === 'node' ? `Node.js ${s.nodeVersion}` : 'Situs statis'
}

export function appPayload(jenis: Jenis, s: WizardState): NewApp {
  const name = siteName(jenis, s)
  const base: NewApp = jenis === 'cms'
    ? (s.app === 'WordPress' ? { name, tech: 'WordPress' } : { name, tech: 'CMS', app: s.app })
    : jenis === 'docker' ? { name, tech: 'Docker' } : { name, tech: 'Kode sendiri' }
  return s.domainMode === 'milik' ? { ...base, domain: s.domainName } : base
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const GIT = /^(https?:\/\/|git@)\S+$/
const ENV_KEY = /^[A-Z_][A-Z0-9_]*$/

/** Galat per kolom untuk satu langkah; objek kosong berarti boleh lanjut. */
export function validateStep(id: StepId, s: WizardState): Record<string, string> {
  const e: Record<string, string> = {}
  if (id === 'app' && !s.app) e.app = 'Pilih satu aplikasi dulu.'
  if (id === 'config') {
    if (!s.title.trim()) e.title = 'Isi judul website dulu.'
    if (!s.adminUser.trim()) e.adminUser = 'Isi nama pengguna admin dulu.'
    if (!EMAIL.test(s.adminEmail.trim())) e.adminEmail = 'Isi email admin yang valid.'
    if (s.adminPw.length < 10) e.adminPw = 'Kata sandi minimal 10 karakter.'
  }
  if (id === 'image') {
    if (!s.image.trim()) e.image = 'Isi image Docker dulu.'
    if (!s.tag.trim()) e.tag = 'Isi tag dulu, misalnya latest.'
  }
  if (id === 'run') {
    const port = Number(s.port)
    if (!/^\d+$/.test(s.port) || port < 1 || port > 65535) e.port = 'Port harus 1 sampai 65535.'
    s.env.forEach((r, i) => { if (!ENV_KEY.test(r.key)) e[`env-${r.id}`] = `Nama variabel ${i + 1}: pakai huruf besar, angka, atau garis bawah.` })
  }
  if (id === 'source') {
    if (!s.siteName.trim() || !slug(s.siteName)) e.siteName = 'Isi nama website dulu.'
    if (s.sourceKind === 'zip' && !s.zipName) e.zip = 'Pilih file ZIP dulu.'
    if (s.sourceKind === 'git') {
      if (!GIT.test(s.gitUrl.trim())) e.gitUrl = 'Isi alamat repository Git yang valid.'
      if (!s.gitBranch.trim()) e.gitBranch = 'Isi nama branch dulu.'
    }
  }
  if (id === 'runtime') {
    if (!s.rootDir.trim()) e.rootDir = 'Isi folder akar dulu.'
    if (s.runtime === 'node' && !s.startCmd.trim()) e.startCmd = 'Isi perintah mulai dulu.'
  }
  if (id === 'domain' && s.domainMode === 'milik' && !s.domainName) e.domain = 'Pilih domain dulu.'
  return e
}
