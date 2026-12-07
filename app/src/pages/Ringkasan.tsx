import { AlertTriangle, Check, ChevronRight, Globe, Mail, Server } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi, useApiContext } from '../api/ApiProvider'
import { homeCondition, sortAttention, sortServices } from '../api/derive'
import { TODAY } from '../api/fixtures'
import type { AttentionItem, Customer, Invoice, Service, ServiceStatus, Ticket } from '../api/types'
import { useAsync } from '../api/useAsync'
import { IllustrationWell } from '../components/art/Illustration'
import { Badge, type Tone } from '../components/ui/Badge'
import { Banner } from '../components/ui/Banner'
import { LinkButton } from '../components/ui/Button'
import { Card, DarkCard } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { SegmentedTabs } from '../components/ui/Tabs'
import { accountProgress } from '../lib/account'
import { formatRupiah, formatTanggal } from '../lib/format'
import { sapaanAktif } from '../lib/sapaan'
import { HomeBaru } from './HomeBaru'

export const STATUS_TONE: Record<ServiceStatus, Tone> = { aktif: 'ok', 'akan-terminated': 'crit', 'menunggu-pembayaran': 'warn', 'menunggu-data': 'info', berhenti: 'crit', berakhir: 'neutral' }
const KIND_ICON = { web: Server, domain: Globe, mail: Mail } as const

type HomeData = { customer: Customer; services: Service[]; invoices: Invoice[]; tickets: Ticket[]; attention: AttentionItem[] }

export function Ringkasan() {
  const api = useApi()
  const { version } = useApiContext()
  const { data, loading } = useAsync<HomeData>(async () => {
    const [customer, services, invoices, tickets, attention] = await Promise.all([api.getCustomer(), api.listServices(), api.listInvoices(), api.listTickets(), api.listAttention()])
    return { customer, services, invoices, tickets, attention: sortAttention(attention) }
  }, [api], version)
  if (loading || !data) return <HomeSkeleton />
  return homeCondition(data.services, data.invoices) === 'baru' ? <HomeBaru firstName={data.customer.firstName} /> : <HomeAktif data={data} />
}

function HomeSkeleton() {
  return (
    <div role="status" aria-label="Memuat halaman" aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2"><Skeleton className="h-7 w-72 max-w-full" /><Skeleton className="h-4 w-96 max-w-full" /></div>
      <Skeleton className="h-16 rounded-sm" />
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2"><Skeleton className="h-52 rounded-lg" /><Skeleton className="h-80 rounded-lg" /></div>
        <div className="flex flex-col gap-4"><Skeleton className="h-52 rounded-lg" /><Skeleton className="h-36 rounded-lg" /></div>
      </div>
    </div>
  )
}

/** Pengingat kelengkapan akun: kartu putih tenang, tidak berebut perhatian dengan tagihan dan layanan. */
function AccountCard({ setup }: { setup: Customer['setup'] }) {
  const { done, total, steps } = accountProgress(setup)
  if (done === total) return null
  return (
    <Card aria-labelledby="acc-h" className="flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
      <div className="flex min-w-60 flex-1 items-center gap-4">
        <div className="relative grid size-11 shrink-0 place-items-center rounded-pill" style={{ background: `conic-gradient(var(--jh-brand-500) ${(done / total) * 360}deg, var(--jh-line) 0)` }} role="progressbar" aria-label="Kelengkapan akun" aria-valuenow={Math.round((done / total) * 100)} aria-valuemin={0} aria-valuemax={100}>
          <span className="grid size-8 place-items-center rounded-pill bg-surface text-caption-strong font-bold tabular-nums">{done}/{total}</span>
        </div>
        <div><h2 id="acc-h" className="font-semibold">Lengkapi akunmu</h2><p className="text-caption text-ink-muted"><b className="tabular-nums">{done} dari {total} selesai</b>. Selesaikan sisanya supaya akunmu siap dipakai penuh.</p></div>
      </div>
      <ul className="flex flex-wrap gap-2">
        {steps.map((st) => (
          <li key={st.id}>
            {st.done
              ? <span className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-success-subtle px-3 text-caption-strong font-semibold text-success"><Check size={14} strokeWidth={2.4} aria-hidden="true" />{st.label}</span>
              : <LinkButton to={st.to} variant="secondary" size="sm">{st.label}<ChevronRight size={14} aria-hidden="true" /></LinkButton>}
          </li>
        ))}
      </ul>
    </Card>
  )
}

/* ---------------- Kondisi 2: sudah punya layanan ---------------- */

function HomeAktif({ data }: { data: HomeData }) {
  const [tab, setTab] = useState('all')
  const unpaid = data.invoices.filter((i) => i.status === 'belum-dibayar').sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const overdue = unpaid.filter((i) => i.dueDate < TODAY)
  const total = unpaid.reduce((t, i) => t + i.amount, 0)
  const todo = (overdue.length > 0 ? 1 : 0) + data.attention.length
  const sorted = sortServices(data.services)
  const counts = { all: sorted.length, web: sorted.filter((s) => s.kind === 'web').length, domain: sorted.filter((s) => s.kind === 'domain').length, mail: sorted.filter((s) => s.kind === 'mail').length }
  const filtered = sorted.filter((s) => tab === 'all' || s.kind === tab)
  const shown = filtered.slice(0, 5)
  const sapa = sapaanAktif(new Date(), data.customer.firstName, todo)
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-display-mobile font-bold tracking-tight md:text-display">{sapa.judul}</h1>
        <p className="mt-1 text-ink-muted">{sapa.sub}</p>
      </div>

      <AccountCard setup={data.customer.setup} />

      {overdue.length > 0 && (
        <Banner tone="warn" icon={<AlertTriangle size={20} strokeWidth={1.8} aria-hidden="true" />} title={`${overdue.length} tagihan sudah lewat jatuh tempo`}
          actions={<><LinkButton to="/akun/tagihan" variant="ghost" size="sm">Lihat tagihan</LinkButton><LinkButton to="/akun/tagihan?bayar=semua" variant="primary" size="sm">Bayar sekarang</LinkButton></>}>
          Total {unpaid.length} tagihan belum dibayar <b className="text-ink tabular-nums">{formatRupiah(total)}</b>. Bayar sekarang supaya layananmu tidak dihentikan sementara.
        </Banner>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
          <Card aria-labelledby="svc-h">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <h2 id="svc-h" className="text-title font-semibold">Layanan kamu</h2>
              <SegmentedTabs label="Filter layanan" value={tab} onChange={setTab} tabs={[
                { id: 'all', label: 'Semua', count: counts.all }, { id: 'web', label: 'Website & Hosting', count: counts.web },
                { id: 'domain', label: 'Domain', count: counts.domain }, { id: 'mail', label: 'Email', count: counts.mail },
              ]} />
            </div>
            <div>
              {shown.map((s) => {
                const Icon = KIND_ICON[s.kind]
                return (
                  <Link key={s.id} to={s.href} className="flex flex-wrap items-center gap-x-4 gap-y-2 row-line px-5 py-3 text-ink hover:bg-surface-subtle">
                    <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-brand-50 text-brand-500"><Icon size={16} aria-hidden="true" /></span>
                    <span className="min-w-40 flex-[2_1_0%]"><b className="block truncate font-semibold">{s.name}</b><span className="text-caption text-ink-muted">{s.meta}</span></span>
                    <span className="flex-[1.2_1_0%]"><Badge tone={STATUS_TONE[s.status]} dot>{s.statusLabel}</Badge></span>
                    <span className="flex-1 text-caption text-ink-muted tabular-nums">{s.until ? formatTanggal(s.until) : s.status === 'menunggu-pembayaran' ? 'Aktif setelah dibayar' : 'Belum aktif'}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-brand-700">{s.action}<ChevronRight size={14} aria-hidden="true" /></span>
                  </Link>
                )
              })}
              <div className="flex items-center justify-between gap-3 row-line px-5 py-3">
                <span className="text-caption text-ink-muted">Menampilkan {shown.length} dari {filtered.length} layanan</span>
                <Link to="/hosting" className="inline-flex items-center gap-1 font-bold text-brand-700">Lihat semua<ChevronRight size={14} aria-hidden="true" /></Link>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <DarkCard aria-labelledby="ai-h2" className="overflow-hidden p-2">
            <div className="h-28 overflow-hidden rounded-sm"><IllustrationWell kind="ai" className="h-full" /></div>
            <div className="flex flex-col gap-1.5 px-3 pb-3 pt-4">
              <Badge tone="brand" className="self-start">Baru</Badge>
              <h2 id="ai-h2" className="text-title font-semibold">Bikin website baru pakai AI Builder</h2>
              <p className="opacity-80">Pasang langsung di hosting yang sudah kamu punya.</p>
              <div className="pt-2"><LinkButton to="/ai-builder" onDark size="sm">Coba sekarang</LinkButton></div>
            </div>
          </DarkCard>
        </div>
      </div>
    </div>
  )
}
