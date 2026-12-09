import { ArrowRight, Search } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ProductScene, type SceneKind } from '../components/art/ProductScene'
import { Button, LinkButton } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { cn } from '../components/ui/cn'
import { Field, TextInput } from '../components/ui/Field'
import { sapaanBaru } from '../lib/sapaan'
import { PaketPicker } from './PaketPicker'

type Tone = 'brand' | 'info' | 'night'
const ART: Record<Tone, string> = { brand: 'art-brand', info: 'art-info', night: 'art-night' }

/** Panel ilustrasi berwarna jenuh di atas kartu produk; ilustrasinya bergerak saat kartu di-hover. */
function ProductArt({ tone, kind, tag }: { tone: Tone; kind: SceneKind; tag: string }) {
  return (
    <div data-theme="light" className={cn('relative h-44 overflow-hidden rounded-lg', ART[tone])}>
      <span aria-hidden="true" className="art-dots absolute inset-0 opacity-50" />
      <span className="absolute left-3 top-3 z-10 rounded-pill bg-on-card-dark px-2.5 py-1 text-caption-strong font-bold text-card-dark shadow-item">{tag}</span>
      <div className="absolute inset-x-2 bottom-0 top-3"><ProductScene kind={kind} /></div>
    </div>
  )
}

function ProductCard({ tone, kind, tag, title, text, children }: { tone: Tone; kind: SceneKind; tag: string; title: string; text: string; children: ReactNode }) {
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

export function HomeBaru({ firstName }: { firstName: string }) {
  const [q, setQ] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const search = (e: FormEvent) => {
    e.preventDefault()
    const name = q.trim().toLowerCase().replace(/\s+/g, '').replace(/\..*$/, '')
    setResult(name ? `${name}.com` : null)
  }
  const sapa = sapaanBaru(new Date(), firstName)
  return (
    <div className="flex flex-col gap-8">
      <header className="mx-auto max-w-3xl text-center">
        <h1 id="mulai-h" className="text-display-mobile font-bold tracking-tight md:text-hero">{sapa.judul}</h1>
      </header>


      <section aria-labelledby="mulai-h" className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ProductCard tone="info" kind="domain" tag="Mulai dari sini" title="Amankan nama bisnismu" text="Nama yang bagus cepat diambil orang. Kunci sekarang, pakai untuk website dan email yang kelihatan profesional.">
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
          <ProductCard tone="brand" kind="hosting" tag="Paling dicari" title="Bawa bisnismu online" text="Pelanggan cari kamu di Google, bukan di brosur. Website cepat dan aman, SSL, backup harian, dan support 24/7 sudah termasuk.">
            <div className="mt-auto pt-3"><LinkButton to="/pesan" variant="secondary" full>Pilih paket hosting<ArrowRight size={16} aria-hidden="true" /></LinkButton></div>
          </ProductCard>
          <ProductCard tone="night" kind="vps" tag="Performa tinggi" title="Butuh tenaga lebih? Pakai VPS" text="Traffic melonjak atau aplikasinya berat? Resource khusus untukmu, akses root penuh, bebas atur sendiri. Linux atau Windows.">
            <div className="mt-auto pt-3"><LinkButton to="/vps/produk" variant="secondary" full>Lihat produk VPS<ArrowRight size={16} aria-hidden="true" /></LinkButton></div>
          </ProductCard>
        </div>
      </section>

      <PaketPicker />
    </div>
  )
}
