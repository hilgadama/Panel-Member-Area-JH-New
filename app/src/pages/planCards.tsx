import { LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { formatRupiah } from '../lib/format'

export type Plan = { name: string; spec: string; price: number }

/** Kartu harga untuk produk yang dipesan lewat /pesan. Tombolnya secondary supaya tidak ada primary berulang. */
export function PlanGrid({ plans, cta, to = '/pesan' }: { plans: Plan[]; cta: string; to?: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {plans.map((p) => (
        <Card key={p.name} className="flex flex-col gap-1.5 p-6">
          <h3 className="text-title font-semibold">{p.name}</h3>
          <p className="text-ink-muted">{p.spec}</p>
          <p className="pt-2 text-caption text-ink-muted"><b className="text-heading font-bold text-ink tabular-nums">{formatRupiah(p.price)}</b>/bln</p>
          <div className="mt-auto pt-4"><LinkButton to={to} variant="secondary" full>{cta}</LinkButton></div>
        </Card>
      ))}
    </div>
  )
}
