import { Eraser } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/layout/Page'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Field, Select } from '../components/ui/Field'
import { Switch } from '../components/ui/Switch'
import { useToast } from '../components/ui/Toast'

/** Satu baris pengaturan dengan saklar. */
function ToggleRow({ title, text, initial }: { title: string; text: string; initial: boolean }) {
  const toast = useToast()
  const [on, setOn] = useState(initial)
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 row-line px-5 py-4">
      <div className="min-w-56 flex-1"><b className="font-semibold">{title}</b><p className="text-ink-muted">{text}</p></div>
      <Switch checked={on} onChange={(v) => { setOn(v); toast.show(`${title} ${v ? 'diaktifkan' : 'dinonaktifkan'}`) }} label={title} />
    </div>
  )
}

export function HostingWebServer() {
  return (
    <>
      <PageHeader title="Web Server" description="Atur cara server melayani semua website di hosting ini." />
      <Card aria-label="Konfigurasi web server">
        <ToggleRow title="Paksa HTTPS" text="Pengunjung yang membuka alamat http otomatis dialihkan ke https." initial />
        <ToggleRow title="Kompresi Gzip" text="Halaman dikirim lebih kecil sehingga lebih cepat dibuka." initial />
        <ToggleRow title="Browser caching" text="Gambar, CSS, dan JavaScript disimpan di browser pengunjung." initial />
        <ToggleRow title="Daftar isi folder" text="Tampilkan isi folder bila tidak ada file index." initial={false} />
      </Card>
    </>
  )
}

export function HostingPhp() {
  const toast = useToast()
  const [php, setPhp] = useState('8.3')
  const [mem, setMem] = useState('256M')
  const [upload, setUpload] = useState('64M')
  const [time, setTime] = useState('60')
  return (
    <>
      <PageHeader title="PHP" description="Versi dan batas PHP untuk hosting ini. Tiap website bisa memakai versi sendiri di VHost." />
      <Card aria-labelledby="php-h">
        <CardHeader id="php-h" title="Konfigurasi PHP" />
        <form className="flex flex-col gap-4 border-t border-line p-5" onSubmit={(e) => { e.preventDefault(); toast.show('Konfigurasi PHP tersimpan') }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="php" label="Versi PHP"><Select id="php" value={php} onChange={(e) => setPhp(e.target.value)}>{['8.1', '8.2', '8.3', '8.4'].map((v) => <option key={v}>{v}</option>)}</Select></Field>
            <Field id="mem" label="Batas memori PHP"><Select id="mem" value={mem} onChange={(e) => setMem(e.target.value)}>{['128M', '256M', '512M', '1024M'].map((v) => <option key={v}>{v}</option>)}</Select></Field>
            <Field id="upl" label="Ukuran upload maksimum"><Select id="upl" value={upload} onChange={(e) => setUpload(e.target.value)}>{['32M', '64M', '128M', '256M'].map((v) => <option key={v}>{v}</option>)}</Select></Field>
            <Field id="tmo" label="Waktu eksekusi maksimum"><Select id="tmo" value={time} onChange={(e) => setTime(e.target.value)}>{['30', '60', '120', '300'].map((v) => <option key={v} value={v}>{v} detik</option>)}</Select></Field>
          </div>
          <div><Button type="submit" variant="primary">Simpan konfigurasi</Button></div>
        </form>
      </Card>
    </>
  )
}

export function HostingCache() {
  const toast = useToast()
  return (
    <>
      <PageHeader title="Cache" description="Percepat website dengan menyimpan hasil yang sering dibuka." />
      <Card aria-label="Pengaturan cache">
        <ToggleRow title="Cache halaman" text="Halaman disimpan jadi file statis supaya server tidak memprosesnya berulang." initial />
        <ToggleRow title="Cache objek" text="Hasil query database yang sering dipakai disimpan di memori." initial={false} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 row-line px-5 py-4">
          <div className="min-w-56 flex-1"><b className="font-semibold">Bersihkan cache</b><p className="text-ink-muted">Hapus semua cache bila perubahan website belum terlihat.</p></div>
          <Button variant="secondary" onClick={() => toast.show('Cache dibersihkan')}><Eraser size={16} aria-hidden="true" />Bersihkan cache</Button>
        </div>
      </Card>
    </>
  )
}
