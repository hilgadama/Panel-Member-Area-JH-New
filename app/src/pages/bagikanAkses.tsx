import { MoreVertical, UserCog, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import type { Service } from '../api/types'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { DataList } from '../components/ui/DataList'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Kosong } from '../components/ui/Kosong'
import { PageSkeleton } from '../components/ui/Skeleton'
import { UnderlineTabs } from '../components/ui/Tabs'
import { useToast } from '../components/ui/Toast'
import { PERAN, setAkses, useAkses, type Akses, type Peran } from '../lib/akses'
import { ARAH, TambahAksesDialog, UbahAksesDialog, type Arah } from './tambahAkses'

export const namaLayanan = (ids: Akses['layanan'], services: Service[]) => ids === 'semua' ? 'Semua layanan' : services.filter((s) => ids.includes(s.id)).map((s) => s.name).join(', ')

/** Satu baris tabel: orang yang kuundang, atau akun lain yang kukelola (atau sedang kuminta). */
type Baris = { id: string; arah: Arah; email: string; peran: Peran; layanan?: Akses['layanan']; status: 'aktif' | 'menunggu' | 'ditolak' }
type Aksi = { judul: string; isi: string; label: string; pesan: string; jalankan: () => void }

const CONTOH = new Set(['u1', 'u2', 'm1', 'm2'])

export function BagikanAksesPage() {
  const api = useApi()
  const toast = useToast()
  const navigate = useNavigate()
  const { data } = useAsync(async () => ({ services: await api.listServices(), me: await api.getCustomer() }), [api])
  const akses = useAkses()
  const { scenario } = useApiContext()
  const [tab, setTab] = useState<Arah>((useLocation().state as { tab?: Arah } | null)?.tab ?? 'kelola')
  const [tambah, setTambah] = useState(false)
  const [terkirimId, setTerkirimId] = useState<string | null>(null)
  const [aksi, setAksi] = useState<Aksi | null>(null)
  const [lihat, setLihat] = useState<Baris | null>(null)
  const [ubahId, setUbahId] = useState<string | null>(null)
  if (!data) return <PageSkeleton />
  const { services, me } = data
  const terkirim = akses.diberi.find((a) => a.id === terkirimId && a.status === 'menunggu')
  const ubah = akses.diberi.find((a) => a.id === ubahId)
  const kelola = (id: string) => { setAkses(() => ({ mengelola: id })); navigate('/') }
  const rows: Baris[] = [
    ...akses.diberi.map((a) => ({ id: a.id, arah: 'undang' as const, email: a.email, peran: a.peran, layanan: a.layanan, status: a.status })),
    // Undangan yang diterima (simulasi sisi penerima) dan permintaanku sendiri.
    ...akses.diberi.filter((a) => akses.diterima.includes(a.id)).map((a) => ({ id: a.id, arah: 'kelola' as const, email: me.email, peran: a.peran, layanan: a.layanan, status: 'aktif' as const })),
    ...akses.diminta.map((m) => ({ id: m.id, arah: 'kelola' as const, email: m.email, peran: m.peran, layanan: m.layanan, status: m.status === 'disetujui' ? 'aktif' as const : 'menunggu' as const })),
  ]
  // Contoh data "belum punya layanan" tidak memakai data akses bawaan, supaya tampilan kosongnya bisa dilihat.
  const ada = scenario === 'baru' ? rows.filter((r) => !CONTOH.has(r.id)) : rows
  const tampil = ada.filter((r) => r.arah === tab)

  const tindakan = (r: Baris): Aksi => {
    if (r.arah === 'undang') return { judul: `Cabut akses ${r.email}?`, isi: `${r.email} tidak bisa lagi membuka layananmu. Kamu bisa mengundangnya lagi kapan saja.`, label: 'Cabut akses', pesan: `Akses ${r.email} dicabut`,
      jalankan: () => setAkses((s) => ({ diberi: s.diberi.filter((x) => x.id !== r.id), diterima: s.diterima.filter((x) => x !== r.id) })) }
    const hapus = () => setAkses((s) => ({ diminta: s.diminta.filter((x) => x.id !== r.id), diterima: s.diterima.filter((x) => x !== r.id) }))
    return r.status === 'menunggu'
      ? { judul: `Batalkan permintaan ke ${r.email}?`, isi: 'Kamu bisa memintanya lagi kapan saja.', label: 'Batalkan permintaan', pesan: 'Permintaan dibatalkan', jalankan: hapus }
      : { judul: `Hapus akses ke ${r.email}?`, isi: 'Akun ini hilang dari daftarmu. Untuk mengelolanya lagi, minta akses baru.', label: 'Hapus akses', pesan: `Akses ke ${r.email} dihapus`, jalankan: hapus }
  }

  return (
    <>
      <PageHeader title="Bagikan akses akun" />

      {terkirim && (
        <div className="mb-4">
          <Banner tone="ok" title="Undangan sudah dikirim" actions={<LinkButton to={`/undangan/${terkirim.id}`} size="sm" variant="secondary">Buka email (contoh)</LinkButton>}>
            {`Minta pemilik email ${terkirim.email} membuka email dari kami, lalu menerima undangannya.`}
          </Banner>
        </div>
      )}

      <Card aria-label="Daftar akses akun" className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <UnderlineTabs label="Jenis akses" value={tab} onChange={(id) => setTab(id as Arah)}
              tabs={(['kelola', 'undang'] as const).map((id) => ({ id, label: ARAH[id].label, count: ada.filter((r) => r.arah === id).length }))} />
            {/* Saat daftar kosong, tombolnya ada di tengah kotak. */}
            {tampil.length > 0 && <Button variant="primary" onClick={() => setTambah(true)}><UserPlus size={16} aria-hidden="true" />{ARAH[tab].tombol}</Button>}
          </div>
          <p className="max-w-prose text-ink-muted">{ARAH[tab].panjang}</p>
        </div>

      {tampil.length === 0 ? (
        <Kosong icon={tab === 'undang' ? Users : UserCog}
          judul={tab === 'undang' ? 'Belum ada orang yang kamu beri akses' : 'Belum ada akun yang kamu kelola'}
          teks={tab === 'undang' ? 'Orang yang kamu beri akses akan tampil di sini, lengkap dengan peran dan statusnya.' : 'Akun yang menyetujui permintaanmu akan tampil di sini dan bisa langsung kamu kelola.'}
          aksi={<Button variant="primary" onClick={() => setTambah(true)}>{ARAH[tab].tombol}</Button>} />
      ) : (
        <DataList<Baris> polos rows={tampil} label={ARAH[tab].label} actionsWidth="11rem"
          columns={[
            { header: 'Email', width: 'minmax(0,2.5fr)', primary: true, cell: (r) => <span className="block break-words">{r.email}</span> },
            { header: 'Peran', cell: (r) => <Badge tone={r.peran === 'admin' ? 'info' : 'neutral'}>{PERAN[r.peran].label}</Badge> },
            { header: 'Akses layanan', width: 'minmax(0,1.3fr)', cell: (r) => !r.layanan ? <span className="text-ink-muted">Dipilih pemilik</span> : (
              <button type="button" aria-label={`Lihat layanan ${r.email}`} onClick={() => setLihat(r)} className={r.layanan === 'semua' ? 'cursor-pointer border-0 bg-transparent p-0 text-left text-ink hover:underline' : 'cursor-pointer border-0 bg-transparent p-0 text-left font-bold text-brand-700 hover:underline'}>
                {r.layanan === 'semua' ? 'Semua layanan' : `${r.layanan.length} layanan`}
              </button>
            ) },
            { header: 'Status', width: 'minmax(0,1.4fr)', cell: (r) => r.status === 'aktif' ? <Badge tone="ok" dot>Aktif</Badge> : r.status === 'ditolak' ? <Badge tone="crit" dot>Ditolak</Badge> : <Badge tone="warn" dot>{r.arah === 'undang' ? 'Menunggu diterima' : 'Menunggu disetujui'}</Badge> },
          ]}
          actions={(r) => {
            const t = tindakan(r)
            const item = 'flex min-h-9 w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-2.5 text-left font-semibold hover:bg-hover'
            return <>
              {r.arah === 'undang'
                ? <Button size="sm" variant="secondary" aria-label={`Edit akses ${r.email}`} onClick={() => setUbahId(r.id)}>Edit</Button>
                : r.status === 'aktif' && <Button size="sm" variant="secondary" aria-label={`Kelola akun ${r.email}`} onClick={() => kelola(r.id)}>Kelola akun</Button>}
              <Dropdown label={`Aksi untuk ${r.email}`} panelClassName="min-w-48" triggerClassName="size-8 justify-center px-0" trigger={<MoreVertical size={16} aria-hidden="true" />}>
                {(close) => <>
                  {r.arah === 'undang' && r.status === 'aktif' && <button type="button" role="menuitem" onClick={() => { close(); kelola(r.id) }} className={`${item} text-ink`}>Lihat tampilan</button>}
                  <button type="button" role="menuitem" onClick={() => { close(); setAksi(t) }} className={`${item} text-critical`}>{t.label}</button>
                </>}
              </Dropdown>
            </>
          }} />
      )}
      </Card>

      {ubah && <UbahAksesDialog akses={ubah} services={services} pemilikEmail={me.email} onClose={() => setUbahId(null)} />}
      {tambah && <TambahAksesDialog arah={tab} services={services} pemilikEmail={me.email} onClose={() => setTambah(false)} onTerkirim={setTerkirimId} />}

      <Dialog open={!!lihat} title="Layanan yang bisa diakses" description={lihat?.email} onClose={() => setLihat(null)}>
        <ul className="m-0 flex list-none flex-col p-0">
          {services.filter((s) => lihat?.layanan === 'semua' || lihat?.layanan?.includes(s.id)).map((s) => (
            <li key={s.id} className="border-b border-line py-2.5 last:border-b-0"><b className="block font-semibold">{s.name}</b><span className="text-caption text-ink-muted">{s.meta}</span></li>
          ))}
        </ul>
      </Dialog>

      <Dialog open={!!aksi} title={aksi?.judul ?? ''} onClose={() => setAksi(null)}
        footer={<><Button variant="ghost" onClick={() => setAksi(null)}>Batal</Button><Button variant="danger" onClick={() => { if (!aksi) return; aksi.jalankan(); toast.show(aksi.pesan); setAksi(null) }}>{aksi?.label}</Button></>}>
        <p className="text-ink-secondary">{aksi?.isi}</p>
      </Dialog>
    </>
  )
}
