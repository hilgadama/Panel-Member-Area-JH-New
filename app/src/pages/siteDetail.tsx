import { ArrowRight, Box, ExternalLink, FileText, Folder, Server } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import type { HostingApp, HostingDetail } from '../api/types'
import { useAsync } from '../api/useAsync'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { SiteSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { BelumDibuat } from './BelumDibuat'

const STATUS = { aktif: { tone: 'ok', label: 'Aktif' }, berhenti: { tone: 'crit', label: 'Berhenti' }, deploy: { tone: 'info', label: 'Sedang deploy' } } as const
const SOURCE: Record<HostingApp['tech'], string> = { WordPress: 'Template', CMS: 'Template', Docker: 'Docker', 'Node.js': 'Source code', 'Kode sendiri': 'Source code' }

/** Kerangka halaman satu website. Menu antarhalamannya ada di sidebar hosting, bukan tab. */
export function SiteDetailLayout() {
  const { id = '', appId = '' } = useParams()
  const api = useApi()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, loading } = useAsync(() => api.listApps(id), [api, id])
  const { data: hosting } = useAsync(() => api.getHosting(id), [api, id])
  const [override, setOverride] = useState<Partial<HostingApp>>({})
  const [confirm, setConfirm] = useState(false)
  const found = data?.find((a) => a.id === appId)
  if (loading || !data) return <SiteSkeleton />
  if (!found) return <BelumDibuat notFound />
  const site = { ...found, ...override }
  const st = STATUS[site.status]
  const toggle = () => {
    const next = { ...site, status: site.status === 'aktif' ? 'berhenti' as const : 'aktif' as const }
    setOverride({ status: next.status }); void api.updateApp(id, next)
    toast.show(site.status === 'aktif' ? `${site.domain} dihentikan` : `${site.domain} dijalankan`, 'info')
  }
  const remove = async () => { await api.deleteApp(id, appId); toast.show(`${site.domain} dihapus`, 'info'); navigate(`/hosting/${id}/aplikasi`) }
  return (
    <div className="flex flex-col gap-4">
      <Card aria-label="Ringkasan website" className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-4 p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-line bg-brand-50 text-brand-500"><Box size={22} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <h1 className="flex flex-wrap items-center gap-2 text-heading font-bold"><span className="truncate">{site.domain}</span><a href={`https://${site.domain}`} target="_blank" rel="noreferrer" aria-label={`Buka ${site.domain}`} className="text-ink-muted hover:text-brand-700"><ExternalLink size={15} aria-hidden="true" /></a></h1>
            <p className="flex flex-wrap items-center gap-2 text-caption text-ink-muted">{[...new Set([site.app ?? site.tech, SOURCE[site.tech]])].join(' · ')}<Badge tone={st.tone} dot>{st.label}</Badge></p>
          </div>
          <div className="flex flex-wrap gap-2">
            {site.status !== 'deploy' && <Button variant="secondary" size="sm" onClick={toggle}>{site.status === 'aktif' ? 'Hentikan' : 'Jalankan'}</Button>}
            <Button variant="ghost" size="sm" onClick={() => setConfirm(true)}>Hapus</Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line bg-surface-subtle px-5 py-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-brand-50 text-brand-500"><Server size={16} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1 basis-48"><span className="block text-caption text-ink-muted">Website ini berjalan di hosting</span><b className="block truncate font-semibold">{hosting ? (hosting.serviceName ?? 'Web Hosting') : '…'}{hosting && <span className="font-normal text-ink-muted"> · Paket {hosting.plan}</span>}</b></span>
          <Link to={`/hosting/${id}`} aria-label={`Buka ${hosting?.serviceName ?? 'hosting'}`} className="inline-flex items-center gap-1 whitespace-nowrap font-bold text-brand-700 hover:underline">Buka hosting<ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
      </Card>
      <Outlet context={{ site, hosting }} />
      <Dialog open={confirm} title={`Hapus ${site.domain}?`} description="Aplikasi dan datanya akan dihapus dari hosting ini. Tindakan ini tidak bisa dibatalkan." onClose={() => setConfirm(false)}
        footer={<><Button variant="secondary" onClick={() => setConfirm(false)}>Batal</Button><Button variant="primary" onClick={() => void remove()}>Hapus aplikasi</Button></>}><span /></Dialog>
    </div>
  )
}
const useCtx = () => useOutletContext<{ site: HostingApp; hosting?: HostingDetail }>()
const useSite = () => useCtx().site

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><dt className="text-ink-muted">{label}</dt><dd className="font-medium">{children}</dd></div>
}

export function SiteInfo() {
  const { site: s, hosting } = useCtx()
  const toast = useToast()
  return (
    <>
      <Card aria-labelledby="info-h">
        <CardHeader id="info-h" title="Informasi" />
        <dl className="grid gap-x-8 gap-y-4 border-t border-line p-5 sm:grid-cols-2">
          <Row label="Hosting">{hosting ? <Link to={`/hosting/${hosting.id}`} className="text-brand-700 hover:underline">{hosting.serviceName ?? 'Web Hosting'}</Link> : '…'}<span className="block text-caption font-normal text-ink-muted">{hosting ? `Hosting ${hosting.plan}` : ''}</span></Row>
          <Row label="Nama aplikasi">{s.app ?? s.name}</Row>
          <Row label="Sumber">{SOURCE[s.tech]}</Row>
          <Row label="Domain">{s.domain}</Row>
          <Row label="Alamat aplikasi">https://{s.domain}</Row>
          <Row label="Status">{STATUS[s.status].label}</Row>
          <Row label="Versi">1</Row>
          <Row label="Ditambahkan">3 Des 2026</Row>
          <Row label="Diperbarui">3 Des 2026</Row>
        </dl>
      </Card>
      <Card aria-labelledby="env-h">
        <CardHeader id="env-h" title="Variabel environment" description="Nilai yang tersimpan tidak ditampilkan."
          action={<Button variant="secondary" size="sm" onClick={() => toast.show('Ubah konfigurasi belum tersambung di tampilan contoh ini', 'info')}>Ubah konfigurasi</Button>} />
        <p className="border-t border-line px-5 py-4 text-ink-muted">Belum ada variabel environment.</p>
      </Card>
    </>
  )
}

export function SiteLogs() {
  const s = useSite()
  const lines = [`[03/Des/2026 09:12:01] Memulai ${s.app ?? s.tech}`, '[03/Des/2026 09:12:04] Koneksi database berhasil', `[03/Des/2026 09:12:06] Melayani https://${s.domain}`, '[03/Des/2026 09:30:44] GET / 200 38 ms']
  return (
    <Card aria-labelledby="log-h">
      <CardHeader id="log-h" title="Log" description="Catatan terbaru dari website ini." />
      <pre className="m-0 overflow-x-auto border-t border-line bg-surface-subtle p-5 font-mono text-mono-sm text-ink-secondary">{lines.join('\n')}</pre>
    </Card>
  )
}

export function SiteFiles() {
  const s = useSite()
  const entries = s.tech === 'Docker' ? [['data', true], ['docker-compose.yml', false]] : s.tech === 'Node.js' ? [['node_modules', true], ['package.json', false], ['server.js', false]] : [['wp-content', true], ['index.php', false], ['.htaccess', false]]
  return (
    <Card aria-labelledby="fm-h">
      <CardHeader id="fm-h" title="File manager" description={`Folder website ini: /public_html/${s.domain}`} />
      <ul className="m-0 list-none border-t border-line p-0">
        {entries.map(([name, folder]) => (
          <li key={String(name)} className="flex items-center gap-2 row-line px-5 py-3">
            {folder ? <Folder size={16} aria-hidden="true" className="text-brand-500" /> : <FileText size={16} aria-hidden="true" className="text-ink-muted" />}{name}
          </li>
        ))}
      </ul>
    </Card>
  )
}
