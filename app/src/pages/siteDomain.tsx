import { ArrowRight, CornerUpRight, Plus, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { HostingApp } from '../api/types'
import { useAsync } from '../api/useAsync'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { Field, Select, TextInput } from '../components/ui/Field'
import { IconButton } from '../components/ui/IconButton'
import { Kosong } from '../components/ui/Kosong'
import { useToast } from '../components/ui/Toast'
import { IsianMigrasi, useFormMigrasi } from './formMigrasi'
import { DaftarMigrasi } from './hostingTools'

const useSite = () => useOutletContext<{ site: HostingApp }>().site
const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i

export function SiteMigrasi() {
  const s = useSite()
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const { data } = useAsync(() => api.listMigrations(), [api], version)
  const form = useFormMigrasi()
  const kirim = () => {
    if (!form.cek()) return
    void api.createMigration(form.isi.url.trim())
    form.reset()
    toast.show('Permintaan migrasi dikirim')
  }
  return (
    <>
      <Card aria-labelledby="mig-h">
        <CardHeader id="mig-h" title="Migrasi website" description={`Pindahkan website dari hosting lama ke ${s.domain}. Tim kami yang memindahkan, tanpa biaya.`} />
        <form noValidate className="grid gap-4 border-t border-line p-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); kirim() }}>
          <IsianMigrasi form={form} />
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <Button type="submit" variant="primary"><Send size={16} aria-hidden="true" />Kirim permintaan</Button>
            <p className="text-caption text-ink-muted">Login cPanel hanya dipakai untuk menyalin file dan database.</p>
          </div>
        </form>
      </Card>
      {data && <DaftarMigrasi rows={data} />}
    </>
  )
}

export function SiteDomains() {
  const s = useSite()
  const toast = useToast()
  const [tambahan, setTambahan] = useState<string[]>([])
  const [buka, setBuka] = useState(false)
  const [hapus, setHapus] = useState<string | null>(null)
  const [nama, setNama] = useState('')
  const [salah, setSalah] = useState('')
  const semua = [s.domain, `www.${s.domain}`, ...tambahan]
  const tutup = () => { setBuka(false); setNama(''); setSalah('') }
  const tambah = () => {
    const d = nama.trim().toLowerCase()
    if (!DOMAIN.test(d)) return setSalah('Isi nama domain lengkap, contoh: tokoku.com.')
    if (semua.includes(d)) return setSalah('Domain ini sudah ada di daftar.')
    setTambahan([...tambahan, d]); tutup(); toast.show(`${d} ditambahkan`)
  }
  return (
    <>
      <Card aria-labelledby="dom-h">
        <CardHeader id="dom-h" title="Kelola domain" description="Alamat yang membuka website ini beserta status SSL-nya."
          action={<Button variant="primary" size="sm" onClick={() => setBuka(true)}><Plus size={16} aria-hidden="true" />Tambah domain</Button>} />
        <ul aria-label="Domain website" className="m-0 list-none border-t border-line p-0">
          {semua.map((d) => {
            const baru = tambahan.includes(d)
            return (
              <li key={d} className="flex flex-wrap items-center gap-3 row-line px-5 py-3">
                <span className="flex min-w-48 flex-1 flex-wrap items-center gap-2"><b className="font-semibold break-all">{d}</b>{d === s.domain && <Badge tone="brand">Utama</Badge>}</span>
                <Badge tone={baru ? 'warn' : 'ok'} dot>{baru ? 'Menunggu DNS' : 'SSL aktif'}</Badge>
                <span className="flex w-8 justify-end">{baru && <IconButton label={`Hapus ${d}`} icon={Trash2} size="sm" onClick={() => setHapus(d)} />}</span>
              </li>
            )
          })}
        </ul>
      </Card>
      <Dialog open={buka} title="Tambah domain" description="Setelah ditambahkan, arahkan DNS domainnya ke hosting ini." onClose={tutup}
        footer={<><Button variant="ghost" onClick={tutup}>Batal</Button><Button variant="primary" onClick={tambah}>Tambahkan</Button></>}>
        <form noValidate className="pb-1" onSubmit={(e) => { e.preventDefault(); tambah() }}>
          <Field id="dom-baru" label="Nama domain" error={salah} hint="Contoh: tokoku.com"><TextInput id="dom-baru" value={nama} invalid={!!salah} onChange={(e) => { setNama(e.target.value); setSalah('') }} /></Field>
        </form>
      </Dialog>
      <Dialog open={!!hapus} title={`Hapus ${hapus}?`} description="Domain ini berhenti membuka website ini. Kamu bisa menambahkannya lagi." onClose={() => setHapus(null)}
        footer={<><Button variant="ghost" onClick={() => setHapus(null)}>Batal</Button><Button variant="danger" onClick={() => { setTambahan(tambahan.filter((x) => x !== hapus)); toast.show(`${hapus} dihapus`); setHapus(null) }}>Hapus domain</Button></>} />
    </>
  )
}

type Alihan = { id: string; dari: string; ke: string; jenis: '301' | '302' }

export function SiteRedirect() {
  const s = useSite()
  const toast = useToast()
  const [list, setList] = useState<Alihan[]>([])
  const [buka, setBuka] = useState(false)
  const [isi, setIsi] = useState<Omit<Alihan, 'id'>>({ dari: '', ke: '', jenis: '301' })
  const [salah, setSalah] = useState<{ dari?: string; ke?: string }>({})
  const tutup = () => { setBuka(false); setIsi({ dari: '', ke: '', jenis: '301' }); setSalah({}) }
  const tambah = () => {
    const dari = `/${isi.dari.trim().replace(/^\/+/, '')}`
    const e = {
      dari: list.some((x) => x.dari === dari) ? 'Alamat ini sudah punya redirect.' : undefined,
      ke: /^https?:\/\/[^\s/]+\.[^\s/]+/i.test(isi.ke.trim()) ? undefined : 'Isi alamat tujuan lengkap, contoh https://tokoku.com.',
    }
    setSalah(e)
    if (e.dari || e.ke) return
    setList([...list, { id: `r-${Date.now()}`, dari, ke: isi.ke.trim(), jenis: isi.jenis }]); tutup(); toast.show('Redirect ditambahkan')
  }
  const tombol = (variant: 'primary' | 'secondary') => <Button variant={variant} size="sm" onClick={() => setBuka(true)}><Plus size={16} aria-hidden="true" />Tambah redirect</Button>
  return (
    <>
      <Card aria-labelledby="red-h">
        <CardHeader id="red-h" title="Redirect" description={`Alihkan pengunjung dari satu alamat di ${s.domain} ke alamat lain.`} action={list.length > 0 ? tombol('primary') : undefined} />
        <div className="border-t border-line">
          {list.length === 0 ? <Kosong icon={CornerUpRight} judul="Belum ada redirect" teks="Berguna saat alamat halaman berubah, supaya pengunjung lama tetap sampai ke tujuan." aksi={tombol('primary')} /> : (
            <ul aria-label="Daftar redirect" className="m-0 list-none p-0">
              {list.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 row-line px-5 py-3">
                  <span className="flex min-w-48 flex-1 flex-wrap items-center gap-2 break-all"><b className="font-semibold">{r.dari}</b><ArrowRight size={14} aria-label="ke" className="shrink-0 text-ink-muted" />{r.ke}</span>
                  <Badge tone="neutral">{r.jenis === '301' ? 'Permanen' : 'Sementara'}</Badge>
                  <IconButton label={`Hapus redirect ${r.dari}`} icon={Trash2} size="sm" onClick={() => { setList(list.filter((x) => x.id !== r.id)); toast.show('Redirect dihapus') }} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
      <Dialog open={buka} title="Tambah redirect" onClose={tutup}
        footer={<><Button variant="ghost" onClick={tutup}>Batal</Button><Button variant="primary" onClick={tambah}>Simpan redirect</Button></>}>
        <form noValidate className="flex flex-col gap-4 pb-1" onSubmit={(e) => { e.preventDefault(); tambah() }}>
          <Field id="red-dari" label="Dari alamat" error={salah.dari} hint={`Contoh: /promo. Kosongkan untuk seluruh ${s.domain}.`}><TextInput id="red-dari" value={isi.dari} invalid={!!salah.dari} onChange={(e) => { setIsi({ ...isi, dari: e.target.value }); setSalah({}) }} /></Field>
          <Field id="red-ke" label="Alihkan ke" error={salah.ke}><TextInput id="red-ke" placeholder="https://tokoku.com/diskon" value={isi.ke} invalid={!!salah.ke} onChange={(e) => { setIsi({ ...isi, ke: e.target.value }); setSalah({}) }} /></Field>
          <Field id="red-jenis" label="Jenis pengalihan"><Select id="red-jenis" value={isi.jenis} onChange={(e) => setIsi({ ...isi, jenis: e.target.value as Alihan['jenis'] })}><option value="301">Permanen (301)</option><option value="302">Sementara (302)</option></Select></Field>
        </form>
      </Dialog>
    </>
  )
}
