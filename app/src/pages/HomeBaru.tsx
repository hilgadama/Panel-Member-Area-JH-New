import { ArrowRight, Search, Sparkles } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Illustration, type IllustrationKind } from '../components/art/Illustration'
import { Badge } from '../components/ui/Badge'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { Field, TextInput } from '../components/ui/Field'
import { formatRupiah } from '../lib/format'
import { sapaanBaru } from '../lib/sapaan'
import { VPS_PRODUCTS } from '../lib/vps'
import { PaketPicker } from './PaketPicker'
import { PromoCarousel } from './PromoCarousel'

type Tone = 'brand' | 'info' | 'ok' | 'night'
const ART: Record<Tone, string> = { brand: 'art-brand', info: 'art-info', ok: 'art-ok', night: 'art-night' }

/** Panel ilustrasi berwarna jenuh di atas kartu produk, dengan kartu putih ilustrasi yang menonjol. */
function ProductArt({ tone, kind, tag }: { tone: Tone; kind: IllustrationKind; tag: string }) {
  return (
    <div data-theme="light" className={cn('relative grid h-44 place-items-center overflow-hidden rounded-lg', ART[tone])}>
      <span aria-hidden="true" className="art-dots absolute inset-0 opacity-70" />
      <span className="absolute left-3 top-3 rounded-pill bg-on-card-dark px-2.5 py-1 text-caption-strong font-bold text-card-dark shadow-item">{tag}</span>
      <div className="relative h-36 w-64 drop-shadow-lg"><Illustration kind={kind} /></div>
    </div>
  )
}

function ProductCard({ tone, kind, tag, title, text, children }: { tone: Tone; kind: IllustrationKind; tag: string; title: string; text: string; children: ReactNode }) {
  return (
    <Card className="group flex flex-col p-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-overlay motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <ProductArt tone={tone} kind={kind} tag={tag} />
      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-4">
        <h3 className="text-title font-semibold">{title}</h3>
        <p className="text-ink-secondary">{text}</p>
        {children}
      </div>
    </Card>
  )
}

function AiBuilderCard() {
  return (
    <Card aria-labelledby="ai-h" className="flex flex-wrap items-center gap-4 p-2 pr-5">
      <div data-theme="light" className="art-brand relative grid h-28 w-full shrink-0 place-items-center overflow-hidden rounded-lg sm:w-56">
        <span aria-hidden="true" className="art-dots absolute inset-0 opacity-70" />
        <div className="relative h-24 w-40 drop-shadow-lg"><Illustration kind="ai" /></div>
      </div>
      <div className="min-w-60 flex-1 py-2 max-sm:px-3">
        <h2 id="ai-h" className="flex items-center gap-2 text-title font-semibold">Belum punya website? Bikin pakai AI Builder<Badge tone="brand">Baru</Badge></h2>
        <p className="mt-1 text-ink-muted">Ceritakan bisnismu dalam beberapa kalimat. AI menyiapkan draf website yang bisa kamu ubah sendiri.</p>
      </div>
      <LinkButton to="/ai-builder" variant="secondary" className="ai-border !border-transparent max-sm:mx-3 max-sm:mb-3"><Sparkles size={16} aria-hidden="true" className="text-brand-500" />Coba AI Builder</LinkButton>
    </Card>
  )
}

export function HomeBaru({ firstName }: { firstName: string }) {
  const [q, setQ] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const search = (e: FormEvent) => {
    e.preventDefault()
    const name = q.trim().toLowerCase().replace(/\s+/g, '').replace(/\..*$/, '')
    setResult(name ? `${name}.com` : null)
  }
  const sapa = sapaanBaru(new Date(), firstName)
  const vpsFrom = VPS_PRODUCTS[0].plans[0].price
  return (
    <div className="flex flex-col gap-8">
      <header className="mx-auto max-w-3xl text-center">
        <h1 id="mulai-h" className="text-display-mobile font-bold tracking-tight md:text-hero">{sapa.judul}</h1>
      </header>


      <section aria-labelledby="mulai-h" className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ProductCard tone="info" kind="domain" tag="Mulai Rp 15.000/thn" title="Cari nama domain" text="Alamat website bisnismu. Ada 100+ ekstensi, dari .id sampai .com.">
            <form onSubmit={search} className="mt-auto flex flex-col gap-2 pt-3">
              <Field id="cari-domain" label="Nama domain" className="[&>label]:sr-only">
                <div className="flex h-10 items-center gap-2 rounded-sm border border-line-strong bg-surface pl-3 pr-1 focus-within:border-brand-500 max-md:h-12">
                  <Search size={16} aria-hidden="true" className="text-ink-muted" />
                  <TextInput id="cari-domain" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik nama domain…" className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 focus:ring-0" />
                  <Button type="submit" variant="secondary" size="sm">Cari</Button>
                </div>
              </Field>
              {result && (
                <div className="flex items-center justify-between gap-2 rounded-sm border border-success-border bg-success-subtle px-3 py-2">
                  <span className="min-w-0"><b className="block truncate">{result}</b><span className="text-caption text-success">Tersedia</span></span>
                  <LinkButton to="/pesan" variant="secondary" size="sm">Pesan domain</LinkButton>
                </div>
              )}
              <Link to="/domain/transfer" className="inline-flex items-center gap-1 text-caption-strong font-bold text-brand-700">Pindahkan domain dari tempat lain<ArrowRight size={12} aria-hidden="true" /></Link>
            </form>
          </ProductCard>
          <ProductCard tone="brand" kind="hosting" tag="Paling dicari" title="Onlinekan website" text="Hosting untuk website bisnis, blog, dan toko online. SSL dan backup harian sudah termasuk.">
            <p className="text-caption text-ink-muted">mulai <b className="text-body-medium text-ink tabular-nums">{formatRupiah(25000)}</b>/bln</p>
            <div className="mt-auto pt-3"><LinkButton to="/pesan" variant="secondary" full>Pilih paket hosting<ArrowRight size={16} aria-hidden="true" /></LinkButton></div>
          </ProductCard>
          <ProductCard tone="night" kind="vps" tag="Baru" title="Cloud VPS" text="Server sendiri dengan akses root, untuk aplikasi dan traffic tinggi. Linux atau Windows.">
            <p className="text-caption text-ink-muted">mulai <b className="text-body-medium text-ink tabular-nums">{formatRupiah(vpsFrom)}</b>/bln</p>
            <div className="mt-auto pt-3"><LinkButton to="/vps/produk" variant="secondary" full>Lihat produk VPS<ArrowRight size={16} aria-hidden="true" /></LinkButton></div>
          </ProductCard>
        </div>
      </section>

      <PromoCarousel />

      <AiBuilderCard />

      <PaketPicker />
    </div>
  )
}
