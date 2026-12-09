import { ArrowUpCircle, CalendarClock, MoreHorizontal, Pencil, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../api/ApiProvider'
import type { HostingSummary } from '../api/types'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Dropdown } from '../components/ui/Dropdown'
import { Field, TextInput } from '../components/ui/Field'
import { RadioOption } from '../components/ui/RadioOption'
import { useToast } from '../components/ui/Toast'
import { formatRupiah } from '../lib/format'

export const PAKET = [
  { name: 'Icon', price: 25000, spec: '1 website · 10 GB NVMe' },
  { name: 'Superstar', price: 55000, spec: 'Website tanpa batas · 50 GB NVMe' },
  { name: 'Legend', price: 95000, spec: 'Website tanpa batas · 100 GB NVMe · prioritas support' },
]

const itemCls = 'flex w-full cursor-pointer items-center gap-3 rounded-sm border-0 bg-transparent px-2.5 py-2 text-left text-ink transition-colors hover:bg-brand-500/10 motion-reduce:transition-none'
function Item({ icon: Icon, children, onClick }: { icon: LucideIcon; children: string; onClick: () => void }) {
  return <button type="button" role="menuitem" onClick={onClick} className={itemCls}><Icon size={16} aria-hidden="true" className="text-ink-muted" />{children}</button>
}

/** Dialog pilih paket lain. `upgrade` (default) hanya paket lebih tinggi; `change` semua paket lain, ditandai Upgrade atau Downgrade.
 *  Upgrade membuat tagihan; downgrade dijadwalkan berlaku mulai periode berikutnya. */
export function UpgradeDialog({ open, hosting, name, onClose, mode = 'upgrade' }: { open: boolean; hosting: HostingSummary; name: string; onClose: () => void; mode?: 'upgrade' | 'change' }) {
  const api = useApi()
  const toast = useToast()
  const change = mode === 'change'
  const options = PAKET.filter((p) => p.name !== hosting.plan && (change || p.price > hosting.priceMonthly))
  const [plan, setPlan] = useState('')
  const chosen = options.find((p) => p.name === plan) ?? options.find((p) => p.price > hosting.priceMonthly) ?? options[0]
  const up = chosen ? chosen.price > hosting.priceMonthly : true
  const submit = async () => {
    if (!chosen) return
    if (up) { await api.upgradeHosting(hosting.id, chosen.name); toast.show(`Tagihan upgrade ke paket ${chosen.name} dibuat. Selesaikan pembayaran di Tagihan.`) }
    else toast.show(`Downgrade ke paket ${chosen.name} dijadwalkan dan berlaku mulai periode berikutnya.`)
    onClose()
  }
  return (
    <Dialog open={open} title={`${change ? 'Ubah paket' : 'Upgrade'} ${name}`} onClose={onClose}
      description={`Paket sekarang: Hosting ${hosting.plan}. ${change ? 'Upgrade langsung aktif setelah dibayar; downgrade berlaku mulai periode berikutnya.' : 'Pilih paket yang lebih tinggi.'}`}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button>{chosen && <Button variant="primary" onClick={() => void submit()}>{up ? 'Lanjut upgrade' : 'Jadwalkan downgrade'}</Button>}</>}>
      {!chosen ? <p className="pb-1 text-ink-secondary">Kamu sudah memakai paket tertinggi.</p> : (
        <div role="radiogroup" aria-label="Paket tujuan" className="flex flex-col gap-2">
          {options.map((p) => (
            <RadioOption key={p.name} checked={chosen.name === p.name} onSelect={() => setPlan(p.name)} title={`Hosting ${p.name}`} hint={p.spec}
              right={<span className="flex flex-col items-end gap-1">{change && <Badge tone={p.price > hosting.priceMonthly ? 'brand' : 'neutral'}>{p.price > hosting.priceMonthly ? 'Upgrade' : 'Downgrade'}</Badge>}<span className="font-semibold tabular-nums">{formatRupiah(p.price)}/bln</span></span>} />
          ))}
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
