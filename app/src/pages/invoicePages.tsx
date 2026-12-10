import { Download, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { TODAY } from '../api/fixtures'
import type { Invoice } from '../api/types'
import { useAsync } from '../api/useAsync'
import { PageHeader } from '../components/layout/Page'
import { Badge } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { Button, LinkButton } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Dialog } from '../components/ui/Dialog'
import { IconButton } from '../components/ui/IconButton'
import { RadioOption } from '../components/ui/RadioOption'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { formatRupiah, formatTanggal } from '../lib/format'

export const METHODS = [
  { id: 'qris', title: 'QRIS', hint: 'Semua aplikasi bank dan e-wallet' }, { id: 'va', title: 'Virtual account BCA', hint: 'Transfer lewat ATM atau m-banking' },
  { id: 'gopay', title: 'GoPay', hint: 'Langsung dari aplikasi Gojek' }, { id: 'kartu', title: 'Kartu kredit atau debit', hint: 'Visa dan Mastercard' },
]

const overdue = (i: Invoice) => i.status === 'belum-dibayar' && i.dueDate < TODAY
export const invoiceHref = (list: Invoice[]) => list.length === 1 ? `/akun/tagihan/${list[0].id}` : `/akun/tagihan/bayar?ids=${list.map((i) => i.id).join(',')}`

/**
 * Pop up sebelum halaman tagihan untuk bayar beberapa tagihan sekaligus: pelanggan melihat layanan apa saja yang perlu dibayar
 * dan bisa menghapus yang belum mau dibayar sekarang (tagihannya tetap ada di daftar Tagihan), lalu lanjut ke halaman tagihan.
 */
export function PayAllDialog({ invoices, onClose }: { invoices: Invoice[]; onClose: () => void }) {
  const navigate = useNavigate()
  const [list, setList] = useState(invoices)
  const total = list.reduce((t, i) => t + i.amount, 0)
  return (
    <Dialog open title="Tagihan yang perlu dibayar" description="Cek layanan yang mau dibayar sekarang. Hapus yang belum perlu, tagihannya tetap ada di daftar Tagihan." onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" disabled={list.length === 0} onClick={() => { onClose(); navigate(invoiceHref(list)) }}>Lanjut ke Pembayaran</Button></>}>
      <div className="flex flex-col gap-3 pb-2">
        {list.length === 0 ? <p className="rounded-sm border border-dashed border-line-2 p-4 text-center text-ink-muted">Belum ada tagihan yang dipilih. Tutup pop up ini untuk kembali ke daftar Tagihan.</p> : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {list.map((i) => (
              <li key={i.id} className="flex items-start gap-3 rounded-sm border border-line p-3">
                <div className="min-w-0 flex-1">
                  <b className="block font-semibold">{i.description}</b>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-ink-muted"><span className="tabular-nums">{i.number}</span>
                    {overdue(i) ? <Badge tone="crit" dot>Lewat jatuh tempo</Badge> : <span>Jatuh tempo {formatTanggal(i.dueDate)}</span>}</span>
                </div>
                <b className="tabular-nums">{formatRupiah(i.amount)}</b>
                <IconButton label={`Hapus ${i.number} dari pembayaran`} icon={Trash2} onClick={() => setList((l) => l.filter((x) => x.id !== i.id))} className="-mr-1.5 -mt-1.5" />
              </li>
            ))}
          </ul>
        )}
        <p className="flex justify-between gap-3 border-t border-line pt-3"><b>Total</b><b className="text-title tabular-nums">{formatRupiah(total)}</b></p>
      </div>
    </Dialog>
  )
}

/** Halaman satu tagihan (/akun/tagihan/:id) atau gabungan beberapa tagihan (/akun/tagihan/bayar?ids=a,b): rincian, metode bayar, lalu tombol bayar. */
export function InvoicePage() {
  const api = useApi()
  const { version } = useApiContext()
  const toast = useToast()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const ids = id === 'bayar' ? (params.get('ids') ?? '').split(',').filter(Boolean) : [id]
  const { data, loading } = useAsync(() => api.listInvoices(), [api], version)
  const [method, setMethod] = useState('qris')
  const [busy, setBusy] = useState(false)
  if (loading || !data) return <PageSkeleton />
  const rows = ids.map((x) => data.find((i) => i.id === x)).filter((i): i is Invoice => !!i)
  if (rows.length === 0 || rows.length !== ids.length) {
    return (
      <Card className="mx-auto mt-6 flex max-w-lg flex-col items-center gap-3 px-6 py-10 text-center">
        <h1 className="text-heading font-bold">Tagihan tidak ditemukan</h1>
        <p className="text-ink-muted">Tagihannya mungkin sudah dibayar atau alamatnya keliru. Cek lagi di daftar Tagihan.</p>
        <LinkButton to="/akun/tagihan" variant="secondary">Ke Daftar Tagihan</LinkButton>
      </Card>
    )
  }
  const multi = rows.length > 1
  const unpaid = rows.filter((r) => r.status === 'belum-dibayar')
  const total = unpaid.reduce((t, r) => t + r.amount, 0)
  const one = rows[0]
  const pay = async () => {
    setBusy(true)
    await api.payInvoices(unpaid.map((i) => i.id))
    setBusy(false)
    const opened = unpaid.find((i) => i.opens)?.opens
    if (opened) { toast.show(`Pembayaran diterima. ${opened.label} sudah aktif.`); navigate(opened.to) } else { toast.show('Pembayaran diterima. Terima kasih!'); navigate('/akun/tagihan') }
  }
  const status = (r: Invoice) => r.status === 'lunas' ? <Badge tone="ok" dot>Lunas</Badge> : overdue(r) ? <Badge tone="crit" dot>Lewat jatuh tempo</Badge> : <Badge tone="warn" dot>Belum dibayar</Badge>
  return (
    <>
      <PageHeader title={multi ? 'Bayar beberapa tagihan' : one.number} description={multi ? `${rows.length} tagihan dibayar sekaligus.` : one.description}
        actions={multi ? undefined : status(one)} />
      <div className="@container">
        <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_24rem]">
          <Card aria-labelledby="rincian-h" className="fade-up">
            <CardHeader id="rincian-h" title="Rincian Tagihan" />
            <ul className="m-0 list-none border-t border-line p-0">
              {rows.map((r) => (
                <li key={r.id} className="row-line flex items-start gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <b className="block font-semibold">{r.description}</b>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-ink-muted"><span className="tabular-nums">{r.number}</span><span>Jatuh tempo {formatTanggal(r.dueDate)}</span>{multi && status(r)}</span>
                  </div>
                  <b className="tabular-nums">{formatRupiah(r.amount)}</b>
                </li>
              ))}
              <li className="flex justify-between gap-3 px-5 py-4"><b>Total</b><b className="text-title tabular-nums">{formatRupiah(rows.reduce((t, r) => t + r.amount, 0))}</b></li>
            </ul>
          </Card>
          <Card aria-labelledby="bayar-h" className="fade-up" style={{ animationDelay: '60ms' }}>
            <CardHeader id="bayar-h" title="Pembayaran" />
            <div className="flex flex-col gap-4 border-t border-line p-5">
              {unpaid.length === 0 ? (
                <>
                  <Banner tone="ok" title="Sudah lunas">Terima kasih, pembayaran tagihan ini sudah kami terima.</Banner>
                  <Button variant="secondary" full onClick={() => toast.show(`Faktur ${one.number} diunduh (contoh)`)}><Download size={16} aria-hidden="true" />Unduh Faktur</Button>
                </>
              ) : (
                <>
                  <div role="radiogroup" aria-label="Metode pembayaran" className="flex flex-col gap-2">
                    {METHODS.map((m) => <RadioOption key={m.id} checked={method === m.id} onSelect={() => setMethod(m.id)} title={m.title} hint={m.hint} />)}
                  </div>
                  <Button variant="primary" full disabled={busy} onClick={pay}>{busy ? 'Memproses…' : `Bayar ${formatRupiah(total)}`}</Button>
                  <Link to="/akun/tagihan" className="text-center text-caption-strong font-bold text-ink-muted hover:text-ink hover:underline">Bayar nanti</Link>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
