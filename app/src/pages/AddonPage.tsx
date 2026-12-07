import { useState } from 'react'
import { useApi } from '../api/ApiProvider'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageSkeleton } from '../components/ui/Skeleton'
import { SegmentedTabs } from '../components/ui/Tabs'

type Cat = 'Lisensi' | 'Keamanan' | 'Backup' | 'Performa'
const ADDONS: { name: string; text: string; cat: Cat }[] = [
  { name: 'cPanel License', text: 'Lisensi cPanel resmi untuk server kamu.', cat: 'Lisensi' },
  { name: 'Imunify', text: 'Pemindai dan pembersih malware otomatis.', cat: 'Keamanan' },
  { name: 'SSL', text: 'Sertifikat SSL untuk koneksi aman.', cat: 'Keamanan' },
  { name: 'Acronis', text: 'Backup server lengkap dengan pemulihan cepat.', cat: 'Backup' },
  { name: 'CloudLinux', text: 'Isolasi sumber daya antar akun di satu server.', cat: 'Performa' },
  { name: 'JetBackup', text: 'Backup harian dengan pemulihan per akun.', cat: 'Backup' },
  { name: 'BitNinja', text: 'Perlindungan server berlapis dari serangan.', cat: 'Keamanan' },
  { name: 'Softaculous', text: 'Pasang WordPress dan 400+ aplikasi sekali klik.', cat: 'Lisensi' },
  { name: 'LiteSpeed', text: 'Web server cepat untuk website ramai pengunjung.', cat: 'Performa' },
]
const CATS: ('Semua' | Cat)[] = ['Semua', 'Lisensi', 'Keamanan', 'Backup', 'Performa']

export function AddonPage() {
  const api = useApi()
  const { loading } = useAsync(() => api.getCustomer(), [api])
  const [cat, setCat] = useState('Semua')
  if (loading) return <PageSkeleton />
  const shown = ADDONS.filter((a) => cat === 'Semua' || a.cat === cat)
  return (
    <>
      <PageHeader title="Addon" description="Tambahan untuk hosting dan servermu: lisensi, keamanan, backup, dan performa." />
      <div className="mb-4"><SegmentedTabs label="Kategori addon" value={cat} onChange={setCat} tabs={CATS.map((c) => ({ id: c, label: c }))} /></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((a) => (
          <Card key={a.name} className="flex flex-col gap-1.5 p-6" role="article" aria-label={a.name}>
            <Badge className="self-start">{a.cat}</Badge>
            <h2 className="pt-1 text-title font-semibold">{a.name}</h2>
            <p className="text-ink-secondary">{a.text}</p>
            <div className="mt-auto pt-4"><LinkButton to="/pesan" variant="secondary">Pesan</LinkButton></div>
          </Card>
        ))}
      </div>
    </>
  )
}
