import { ArrowUpCircle, CalendarClock, MoreHorizontal, Pencil, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import type { HostingSummary } from '../api/types'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, TextInput } from '../components/ui/Field'
import { RadioOption } from '../components/ui/RadioOption'
import { useToast } from '../components/ui/Toast'
import { formatRupiah } from '../lib/format'

const PAKET = [
  { name: 'Icon', price: 25000, spec: '1 website · 10 GB NVMe' },
  { name: 'Superstar', price: 55000, spec: 'Website tanpa batas · 50 GB NVMe' },
  { name: 'Legend', price: 95000, spec: 'Website tanpa batas · 100 GB NVMe · prioritas support' },
]

const itemCls = 'flex w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-ink transition-colors hover:bg-brand-500/10 motion-reduce:transition-none'
function Item({ icon: Icon, children, onClick }: { icon: LucideIcon; children: string; onClick: () => void }) {
  return <button type="button" role="menuitem" onClick={onClick} className={itemCls}><Icon size={16} aria-hidden="true" className="text-ink-muted" />{children}</button>
}

/** Dialog pilih paket yang lebih tinggi, dipakai menu kartu hosting dan halaman Ringkasan. */
export function UpgradeDialog({ open, hosting, name, onClose }: { open: boolean; hosting: HostingSummary; name: string; onClose: () => void }) {
  const api = useApi()
  const toast = useToast()
  const options = PAKET.filter((p) => p.price > hosting.priceMonthly)
  const [plan, setPlan] = useState('')
  const chosen = plan || options[0]?.name || ''
  return (
    <Dialog open={open} title={`Upgrade ${name}`} description={`Paket sekarang: Hosting ${hosting.plan}. Pilih paket yang lebih tinggi.`} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button>{options.length > 0 && <Button variant="primary" onClick={async () => { await api.upgradeHosting(hosting.id, chosen); toast.show(`Tagihan upgrade ke paket ${chosen} dibuat. Selesaikan pembayaran di Tagihan.`); onClose() }}>Lanjut upgrade</Button>}</>}>
      {options.length === 0 ? <p className="pb-1 text-ink-secondary">Kamu sudah memakai paket tertinggi.</p> : (
        <div role="radiogroup" aria-label="Paket tujuan" className="flex flex-col gap-2">
          {options.map((p) => <RadioOption key={p.name} checked={chosen === p.name} onSelect={() => setPlan(p.name)} title={`Hosting ${p.name}`} hint={p.spec} right={<span className="font-semibold tabular-nums">{formatRupiah(p.price)}/bln</span>} />)}
        </div>
      )}
    </Dialog>
  )
}

/** Menu titik tiga di kartu hosting: ubah nama layanan, perpanjang, upgrade. */
export function HostingMenu({ hosting, name }: { hosting: HostingSummary; name: string }) {
  const api = useApi()
  const toast = useToast()
  const navigate = useNavigate()
  const [dialog, setDialog] = useState<'rename' | 'upgrade' | null>(null)
  const [draft, setDraft] = useState(name)
  const close = () => setDialog(null)
  const aktif = hosting.status === 'aktif'
  return (
    <>
      <Dropdown label={`Menu ${name}`} trigger={<MoreHorizontal size={16} aria-hidden="true" />} panelClassName="min-w-56"
        triggerClassName="size-8 justify-center rounded-xs border border-line-2 bg-surface px-0 shadow-item hover:bg-surface-subtle">
        {(done) => (
          <>
            <Item icon={Pencil} onClick={() => { done(); setDraft(name); setDialog('rename') }}>Ubah nama layanan</Item>
            <Item icon={CalendarClock} onClick={() => { done(); navigate(`/hosting/perpanjang?hosting=${hosting.id}`) }}>Perpanjang</Item>
            {aktif && <Item icon={ArrowUpCircle} onClick={() => { done(); setDialog('upgrade') }}>Upgrade paket</Item>}
          </>
        )}
      </Dropdown>
      <Dialog open={dialog === 'rename'} title="Ubah nama layanan" description="Nama ini hanya tampil di panel kamu." onClose={close}
        footer={<><Button variant="ghost" onClick={close}>Batal</Button><Button variant="primary" disabled={!draft.trim()} onClick={async () => { await api.renameHosting(hosting.id, draft); toast.show(`Nama layanan diubah menjadi ${draft.trim()}`); close() }}>Simpan</Button></>}>
        <div className="pb-1"><Field id="nama-layanan" label="Nama layanan"><TextInput id="nama-layanan" value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} /></Field></div>
      </Dialog>
      <UpgradeDialog open={dialog === 'upgrade'} hosting={hosting} name={name} onClose={close} />
    </>
  )
}
