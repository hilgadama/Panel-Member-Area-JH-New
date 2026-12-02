import { cn } from '../ui/cn'

export type IllustrationKind = 'hosting' | 'domain' | 'vps' | 'ai' | 'kosong'

const S = 'fill-surface stroke-line-2 [stroke-width:1.5]'
const DASH = 'fill-none stroke-line-2 [stroke-width:1.5] [stroke-dasharray:5_5]'
const BDASH = 'fill-surface stroke-brand-200 [stroke-width:1.5] [stroke-dasharray:5_5]'
const SK = 'fill-line'
const PEACH = 'fill-brand-100'
const BR = 'fill-brand-500'
const WHITE = 'fill-none stroke-surface [stroke-width:2] [stroke-linecap:round]'

function Hosting() {
  return (
    <>
      <rect className={DASH} x="40" y="18" width="240" height="128" rx="12" />
      <rect className={S} x="92" y="38" width="136" height="88" rx="10" />
      <circle className={SK} cx="106" cy="50" r="3" /><circle className={SK} cx="116" cy="50" r="3" /><circle className={SK} cx="126" cy="50" r="3" />
      <path d="M92 60h136" className="stroke-line-2 [stroke-width:1.5]" />
      <rect className={PEACH} x="106" y="72" width="64" height="7" rx="3.5" /><rect className={SK} x="176" y="72" width="36" height="7" rx="3.5" />
      <rect className={SK} x="106" y="88" width="96" height="7" rx="3.5" /><rect className={SK} x="106" y="104" width="58" height="7" rx="3.5" />
      <circle className={BR} cx="214" cy="112" r="14" /><path className={WHITE} d="M214 118v-12M209 111l5-5 5 5" />
    </>
  )
}
function Domain() {
  return (
    <>
      <path className={S} d="M48 164V108a14 14 0 0 1 14-14h196a14 14 0 0 1 14 14v56" />
      <rect className={SK} x="78" y="124" width="70" height="8" rx="4" /><rect className={SK} x="156" y="124" width="84" height="8" rx="4" />
      <rect className={BDASH} x="64" y="22" width="192" height="40" rx="20" />
      <circle className={PEACH} cx="86" cy="42" r="9" /><circle className={cn(BR, 'opacity-55')} cx="86" cy="42" r="4" />
      <rect className={PEACH} x="102" y="38" width="78" height="8" rx="4" /><rect className={SK} x="188" y="38" width="30" height="8" rx="4" />
      <circle className={PEACH} cx="236" cy="42" r="10" /><path className="fill-none stroke-brand-500 [stroke-width:2] [stroke-linecap:round]" d="M236 37v10M231 42h10" />
      <rect className={S} x="64" y="72" width="192" height="40" rx="20" />
      <circle className={PEACH} cx="86" cy="92" r="9" /><circle className={BR} cx="86" cy="92" r="4" />
      <rect className={PEACH} x="102" y="88" width="78" height="8" rx="4" /><rect className={SK} x="188" y="88" width="30" height="8" rx="4" />
      <circle className={BR} cx="236" cy="92" r="10" /><path className={WHITE} d="M236 87v10M231 92h10" />
    </>
  )
}
function Vps() {
  return (
    <>
      <path className={DASH} d="M104 14h112M104 150h112M44 52v60M276 52v60" />
      <rect className={S} x="100" y="40" width="120" height="36" rx="9" /><rect className={S} x="100" y="86" width="120" height="36" rx="9" />
      <rect className={SK} x="114" y="55" width="44" height="6" rx="3" /><rect className={SK} x="114" y="101" width="44" height="6" rx="3" />
      <circle className={PEACH} cx="190" cy="58" r="4" /><circle className={BR} cx="204" cy="58" r="4" />
      <circle className={PEACH} cx="190" cy="104" r="4" /><circle className={SK} cx="204" cy="104" r="4" />
      <rect className={BR} x="236" y="26" width="58" height="22" rx="11" />
      <text x="265" y="41" textAnchor="middle" className="fill-on-brand text-caption-strong font-bold">Segera</text>
    </>
  )
}
function Ai() {
  return (
    <>
      <rect className={S} x="60" y="16" width="176" height="104" rx="10" />
      <path d="M60 36h176" className="stroke-line-2 [stroke-width:1.5]" />
      <circle className={SK} cx="72" cy="26" r="2.5" /><circle className={SK} cx="81" cy="26" r="2.5" /><circle className={SK} cx="90" cy="26" r="2.5" />
      <rect className={PEACH} x="74" y="48" width="70" height="44" rx="6" />
      <rect className={SK} x="154" y="50" width="66" height="7" rx="3.5" /><rect className={SK} x="154" y="64" width="50" height="7" rx="3.5" />
      <rect className={BDASH} x="154" y="78" width="66" height="14" rx="7" />
      <rect className={SK} x="74" y="102" width="146" height="6" rx="3" />
      <path className={BR} d="M246 22l3.6 9.4 9.4 3.6-9.4 3.6L246 48l-3.6-9.4-9.4-3.6 9.4-3.6z" />
    </>
  )
}
function Kosong() {
  return (
    <>
      <rect className={DASH} x="60" y="22" width="200" height="120" rx="14" />
      <rect className={S} x="96" y="48" width="128" height="68" rx="10" />
      <rect className={PEACH} x="112" y="64" width="60" height="7" rx="3.5" /><rect className={SK} x="112" y="80" width="96" height="7" rx="3.5" /><rect className={SK} x="112" y="96" width="70" height="7" rx="3.5" />
      <circle className={BR} cx="216" cy="46" r="13" /><path className={WHITE} d="M216 40v12M210 46h12" />
    </>
  )
}

export function Illustration({ kind, className }: { kind: IllustrationKind; className?: string }) {
  const Part = { hosting: Hosting, domain: Domain, vps: Vps, ai: Ai, kosong: Kosong }[kind]
  return (
    <svg viewBox="0 0 320 164" aria-hidden="true" className={cn('block size-full', className)}>
      <Part />
    </svg>
  )
}

/** Sumur ilustrasi: bidang lembut dengan sudut sejajar kartu induk. */
export function IllustrationWell({ kind, className }: { kind: IllustrationKind; className?: string }) {
  return (
    <div className={cn('grid h-40 place-items-center overflow-hidden rounded-sm border border-line bg-surface-subtle', className)}>
      <Illustration kind={kind} />
    </div>
  )
}
