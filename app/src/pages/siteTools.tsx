import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { HostingApp, HostingDetail } from '../api/types'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { Switch } from '../components/ui/Switch'
import { useToast } from '../components/ui/Toast'

const useSite = () => useOutletContext<{ site: HostingApp; hosting?: HostingDetail }>().site

export function SiteSsl() {
  const s = useSite()
  const toast = useToast()
  const domains = [s.domain, `www.${s.domain}`]
  return (
    <Card aria-labelledby="ssl-h">
      <CardHeader id="ssl-h" title="SSL" description="Sertifikat HTTPS untuk domain website ini. Diperpanjang otomatis." />
      <ul className="m-0 list-none border-t border-line p-0">
        {domains.map((d) => (
          <li key={d} className="flex flex-wrap items-center gap-3 row-line px-5 py-3">
            <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{d}</b><span className="text-caption text-ink-muted">Let's Encrypt · aktif sampai 2 Mar 2027</span></span>
            <Badge tone="ok" dot>Aktif</Badge>
            <Button size="sm" variant="secondary" aria-label={`Perbarui SSL ${d}`} onClick={() => toast.show(`SSL ${d} diperbarui`)}>Perbarui</Button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

type Cron = { id: string; every: string; command: string }

export function SiteCron() {
  const toast = useToast()
  const [jobs, setJobs] = useState<Cron[]>([{ id: 'c1', every: 'Setiap jam', command: 'php artisan schedule:run' }])
  const [open, setOpen] = useState(false)
  const [every, setEvery] = useState('Setiap hari, 02.00')
  const [command, setCommand] = useState('')
  const close = () => { setOpen(false); setCommand('') }
  return (
    <>
      <Card aria-labelledby="cron-h">
        <CardHeader id="cron-h" title="Cron Job" description="Tugas yang dijalankan otomatis sesuai jadwal." action={<Button variant="secondary" size="sm" onClick={() => setOpen(true)}><Plus size={16} aria-hidden="true" />Tambah Cron Job</Button>} />
        {jobs.length === 0 ? <p className="border-t border-line p-5 text-ink-muted">Belum ada Cron Job.</p> : (
          <ul className="m-0 list-none border-t border-line p-0">
            {jobs.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center gap-3 row-line px-5 py-3">
                <span className="min-w-0 flex-1"><b className="block font-semibold">{j.every}</b><code className="block truncate font-mono text-mono-sm text-ink-secondary">{j.command}</code></span>
                <Button size="sm" variant="ghost" aria-label={`Hapus Cron Job ${j.command}`} onClick={() => { setJobs(jobs.filter((x) => x.id !== j.id)); toast.show('Cron Job dihapus') }}>Hapus</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Dialog open={open} title="Tambah Cron Job" onClose={close}
        footer={<><Button onClick={close}>Batal</Button><Button variant="primary" disabled={!command.trim()} onClick={() => { setJobs([...jobs, { id: `c${Date.now()}`, every, command: command.trim() }]); close(); toast.show('Cron Job ditambahkan') }}>Tambah</Button></>}>
        <div className="flex flex-col gap-4 pb-1">
          <Field id="cron-every" label="Jadwal"><Select id="cron-every" value={every} onChange={(e) => setEvery(e.target.value)}>{['Setiap menit', 'Setiap jam', 'Setiap hari, 02.00', 'Setiap minggu'].map((v) => <option key={v}>{v}</option>)}</Select></Field>
          <Field id="cron-cmd" label="Perintah"><TextInput id="cron-cmd" value={command} onChange={(e) => setCommand(e.target.value)} placeholder="contoh: php artisan schedule:run" /></Field>
        </div>
      </Dialog>
    </>
  )
}

export function SiteVhost() {
  const s = useSite()
  const toast = useToast()
  const [php, setPhp] = useState('8.3')
  const [https, setHttps] = useState(true)
  return (
    <Card aria-labelledby="vh-h">
      <CardHeader id="vh-h" title="VHost" description={`Pengaturan server khusus untuk ${s.domain}.`} />
      <form className="flex flex-col gap-4 border-t border-line p-5" onSubmit={(e) => { e.preventDefault(); toast.show('VHost tersimpan') }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="vh-root" label="Folder website"><TextInput id="vh-root" readOnly value={`/public_html/${s.domain}`} /></Field>
          <Field id="vh-php" label="Versi PHP"><Select id="vh-php" value={php} onChange={(e) => setPhp(e.target.value)}>{['8.1', '8.2', '8.3', '8.4'].map((v) => <option key={v}>{v}</option>)}</Select></Field>
        </div>
        <div className="flex items-center gap-3"><Switch checked={https} onChange={setHttps} label="Paksa HTTPS" /><span>Paksa HTTPS</span></div>
        <div><Button type="submit" variant="primary">Simpan VHost</Button></div>
      </form>
    </Card>
  )
}
